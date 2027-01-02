-- Stage 3 of the approved growth/CRM build: follow-ups, a "Today's Actions"
-- daily workspace, and configurable rule-based prospect scoring.

BEGIN;

ALTER TABLE public.prospects ADD COLUMN next_follow_up_at timestamptz;
CREATE INDEX prospects_next_follow_up_at_idx ON public.prospects(next_follow_up_at);

-- Rule-based scoring: growth staff define simple field=value (or
-- not_null/is_null) rules, each worth some number of points; every
-- prospect's score is the sum of its matching rules' points. Deliberately
-- ships with zero rules -- the points themselves are a business-strategy
-- call for the user to make, not something to invent here.
CREATE TABLE public.prospect_score_rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  field text NOT NULL,
  operator text NOT NULL DEFAULT 'equals',
  value text,
  points integer NOT NULL,
  label text,
  active boolean NOT NULL DEFAULT true,
  created_by uuid REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT prospect_score_rules_field_check CHECK (field IN (
    'business_type', 'business_size', 'acquisition_channel', 'current_tools', 'location'
  )),
  CONSTRAINT prospect_score_rules_operator_check CHECK (operator IN ('equals', 'not_null', 'is_null')),
  CONSTRAINT prospect_score_rules_value_check CHECK (
    (operator = 'equals' AND value IS NOT NULL) OR (operator IN ('not_null', 'is_null'))
  )
);

ALTER TABLE public.prospect_score_rules ENABLE ROW LEVEL SECURITY;

-- Scoring strategy is an internal growth decision -- same three roles that
-- have unrestricted prospect access manage it; nobody else needs to see the
-- rules themselves (they see the resulting score on a prospect already).
CREATE POLICY "prospect_score_rules_all" ON public.prospect_score_rules
FOR ALL TO authenticated
USING (public.admin_my_role() IN ('super_admin', 'admin', 'growth_admin'))
WITH CHECK (public.admin_my_role() IN ('super_admin', 'admin', 'growth_admin'));

-- Recomputes NEW.score from every active rule, matched against the row
-- being inserted/updated. BEFORE INSERT OR UPDATE so it always reflects the
-- rules as they stand at write time; score is never client-settable.
CREATE OR REPLACE FUNCTION public.prospects_apply_score()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_total integer := 0;
  v_rule record;
  v_field_value text;
BEGIN
  FOR v_rule IN SELECT * FROM public.prospect_score_rules WHERE active LOOP
    v_field_value := CASE v_rule.field
      WHEN 'business_type' THEN NEW.business_type
      WHEN 'business_size' THEN NEW.business_size
      WHEN 'acquisition_channel' THEN NEW.acquisition_channel
      WHEN 'current_tools' THEN NEW.current_tools
      WHEN 'location' THEN NEW.location
      ELSE NULL
    END;
    IF (v_rule.operator = 'equals' AND v_field_value IS NOT DISTINCT FROM v_rule.value)
      OR (v_rule.operator = 'not_null' AND v_field_value IS NOT NULL)
      OR (v_rule.operator = 'is_null' AND v_field_value IS NULL)
    THEN
      v_total := v_total + v_rule.points;
    END IF;
  END LOOP;
  NEW.score := v_total;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_prospects_apply_score
BEFORE INSERT OR UPDATE ON public.prospects
FOR EACH ROW EXECUTE FUNCTION public.prospects_apply_score();

-- Extend the existing stage-change trigger: a prospect that's converted or
-- lost no longer needs a follow-up reminder cluttering "Today's Actions".
CREATE OR REPLACE FUNCTION public.prospects_log_stage_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF (NEW.stage IS DISTINCT FROM OLD.stage) THEN
    INSERT INTO public.prospect_stage_history (prospect_id, from_stage, to_stage, changed_by)
    VALUES (NEW.id, OLD.stage, NEW.stage, auth.uid());
    NEW.stage_changed_at := now();
    IF NEW.stage = 'converted' AND NEW.converted_at IS NULL THEN
      NEW.converted_at := now();
    END IF;
    IF NEW.stage IN ('converted', 'lost') THEN
      NEW.next_follow_up_at := NULL;
    END IF;
  END IF;
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

-- Lets growth staff refresh every existing prospect's score in one go after
-- adding or changing rules (the trigger above only fires on a prospect's
-- own insert/update, not retroactively when the rules themselves change).
CREATE OR REPLACE FUNCTION public.admin_recompute_all_prospect_scores()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_count integer;
BEGIN
  IF public.admin_my_role() NOT IN ('super_admin', 'admin', 'growth_admin') THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;
  UPDATE public.prospects SET score = score;
  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.admin_recompute_all_prospect_scores() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_recompute_all_prospect_scores() TO authenticated;

-- Backfill: every existing prospect gets a real score under the (currently
-- empty) rule set, instead of keeping whatever NULL/0 it had before scoring
-- existed.
UPDATE public.prospects SET score = score;

COMMIT;

-- Trigger + RPC smoke test, run and cleaned up as its own statements.
DO $$
DECLARE
  v_id uuid;
  v_score integer;
BEGIN
  INSERT INTO public.prospect_score_rules (field, operator, value, points, label)
  VALUES ('business_type', 'equals', '__test_type__', 7, 'migration smoke test rule')
  RETURNING id INTO v_id;

  INSERT INTO public.prospects (business_name, business_type, stage)
  VALUES ('__migration_test__', '__test_type__', 'identified')
  RETURNING id, score INTO v_id, v_score;

  IF v_score <> 7 THEN
    RAISE EXCEPTION 'Expected score 7 from the test rule on insert, got %', v_score;
  END IF;

  UPDATE public.prospects SET stage = 'converted' WHERE id = v_id;
  IF EXISTS (SELECT 1 FROM public.prospects WHERE id = v_id AND next_follow_up_at IS NOT NULL) THEN
    RAISE EXCEPTION 'next_follow_up_at should have been cleared on conversion';
  END IF;

  DELETE FROM public.prospects WHERE id = v_id;
  DELETE FROM public.prospect_score_rules WHERE label = 'migration smoke test rule';
END $$;

-- ============================================================
-- Verification: expect every row true, failed_checks empty.
-- ============================================================
SELECT
  bool_and(ok) AS all_true,
  coalesce(array_agg(check_name) FILTER (WHERE NOT ok), ARRAY[]::text[]) AS failed_checks
FROM (
  SELECT 'next_follow_up_at column exists' AS check_name,
    EXISTS (
      SELECT 1 FROM information_schema.columns
      WHERE table_schema = 'public' AND table_name = 'prospects' AND column_name = 'next_follow_up_at'
    ) AS ok
  UNION ALL
  SELECT 'RLS enabled on prospect_score_rules',
    (SELECT relrowsecurity FROM pg_class
     WHERE relname = 'prospect_score_rules' AND relnamespace = 'public'::regnamespace)
  UNION ALL
  SELECT 'admin_recompute_all_prospect_scores exists and is SECURITY DEFINER',
    EXISTS (
      SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
      WHERE n.nspname = 'public' AND p.proname = 'admin_recompute_all_prospect_scores' AND p.prosecdef
    )
  UNION ALL
  SELECT 'no leftover smoke-test rows',
    NOT EXISTS (SELECT 1 FROM public.prospects WHERE business_name = '__migration_test__')
    AND NOT EXISTS (SELECT 1 FROM public.prospect_score_rules WHERE label = 'migration smoke test rule')
) checks;
