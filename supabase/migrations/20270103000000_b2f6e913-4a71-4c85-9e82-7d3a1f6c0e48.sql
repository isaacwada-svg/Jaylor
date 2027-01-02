-- Stage 2 of the approved growth/CRM build: a real sales pipeline on top of
-- the existing `leads` table, per the user's explicit instruction to extend
-- rather than discard it. `leads` keeps working exactly as before (it's
-- still what the public contact-form submission path writes to); a trigger
-- now also creates a linked `prospects` row for every new lead, and existing
-- leads are backfilled once, idempotently.

BEGIN;

CREATE TABLE public.prospects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id uuid REFERENCES public.leads(id) ON DELETE SET NULL,
  business_name text NOT NULL,
  contact_name text,
  email text,
  phone text,
  business_type text,
  location text,
  business_size text,
  current_tools text,
  acquisition_channel text,
  stage text NOT NULL DEFAULT 'identified',
  stage_changed_at timestamptz NOT NULL DEFAULT now(),
  assigned_to uuid REFERENCES auth.users(id),
  score integer,
  notes text,
  linked_store_id uuid REFERENCES public.stores(id),
  converted_at timestamptz,
  lost_reason text,
  created_by uuid REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT prospects_stage_check CHECK (stage IN (
    'identified', 'contacted', 'demonstrated', 'onboarding', 'activated', 'converted', 'lost'
  ))
);

CREATE INDEX prospects_stage_idx ON public.prospects(stage);
CREATE INDEX prospects_assigned_to_idx ON public.prospects(assigned_to);
CREATE INDEX prospects_lead_id_idx ON public.prospects(lead_id);

CREATE TABLE public.prospect_activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  prospect_id uuid NOT NULL REFERENCES public.prospects(id) ON DELETE CASCADE,
  activity_type text NOT NULL,
  summary text NOT NULL,
  occurred_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT prospect_activities_type_check CHECK (activity_type IN (
    'call', 'email', 'whatsapp', 'meeting', 'demo', 'note'
  ))
);
CREATE INDEX prospect_activities_prospect_id_idx ON public.prospect_activities(prospect_id);

-- Append-only audit trail of stage transitions, written only by the trigger
-- below (never directly by client code) -- same spirit as this codebase's
-- existing log_audit_event() pattern elsewhere.
CREATE TABLE public.prospect_stage_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  prospect_id uuid NOT NULL REFERENCES public.prospects(id) ON DELETE CASCADE,
  from_stage text,
  to_stage text NOT NULL,
  changed_by uuid REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX prospect_stage_history_prospect_id_idx ON public.prospect_stage_history(prospect_id);

ALTER TABLE public.prospects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prospect_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prospect_stage_history ENABLE ROW LEVEL SECURITY;

-- Visibility model, reusing the existing admin_my_role() function:
--  - super_admin / admin / growth_admin: see and manage every prospect.
--  - sales_rep: only prospects assigned to them.
--  - customer_success: only prospects assigned to them, once in or past
--    onboarding -- earlier-stage prospects are a sales concern, not theirs.
--  - everyone else (support, partnership_manager, academy_admin): no access
--    yet -- none of their features touch this table today; add a policy
--    when that changes instead of granting access nothing uses.
CREATE POLICY "prospects_select" ON public.prospects
FOR SELECT TO authenticated
USING (
  public.admin_my_role() IN ('super_admin', 'admin', 'growth_admin')
  OR (public.admin_my_role() = 'sales_rep' AND assigned_to = auth.uid())
  OR (public.admin_my_role() = 'customer_success' AND assigned_to = auth.uid()
      AND stage IN ('onboarding', 'activated', 'converted'))
);

CREATE POLICY "prospects_insert" ON public.prospects
FOR INSERT TO authenticated
WITH CHECK (
  public.admin_my_role() IN ('super_admin', 'admin', 'growth_admin', 'sales_rep')
);

CREATE POLICY "prospects_update" ON public.prospects
FOR UPDATE TO authenticated
USING (
  public.admin_my_role() IN ('super_admin', 'admin', 'growth_admin')
  OR (public.admin_my_role() = 'sales_rep' AND assigned_to = auth.uid())
  OR (public.admin_my_role() = 'customer_success' AND assigned_to = auth.uid()
      AND stage IN ('onboarding', 'activated', 'converted'))
)
WITH CHECK (
  public.admin_my_role() IN ('super_admin', 'admin', 'growth_admin')
  OR (public.admin_my_role() = 'sales_rep' AND assigned_to = auth.uid())
  OR (public.admin_my_role() = 'customer_success' AND assigned_to = auth.uid()
      AND stage IN ('onboarding', 'activated', 'converted'))
);

CREATE POLICY "prospects_delete" ON public.prospects
FOR DELETE TO authenticated
USING (public.admin_my_role() IN ('super_admin', 'admin', 'growth_admin'));

-- Activities/history inherit visibility from their parent prospect row via
-- the EXISTS subquery, which is itself subject to the prospects RLS above.
CREATE POLICY "prospect_activities_select" ON public.prospect_activities
FOR SELECT TO authenticated
USING (EXISTS (SELECT 1 FROM public.prospects p WHERE p.id = prospect_activities.prospect_id));

CREATE POLICY "prospect_activities_insert" ON public.prospect_activities
FOR INSERT TO authenticated
WITH CHECK (EXISTS (SELECT 1 FROM public.prospects p WHERE p.id = prospect_activities.prospect_id));

CREATE POLICY "prospect_stage_history_select" ON public.prospect_stage_history
FOR SELECT TO authenticated
USING (EXISTS (SELECT 1 FROM public.prospects p WHERE p.id = prospect_stage_history.prospect_id));

-- Stage-change + updated_at bookkeeping, and the append-only history trail.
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
  END IF;
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_prospects_stage_change
BEFORE UPDATE ON public.prospects
FOR EACH ROW EXECUTE FUNCTION public.prospects_log_stage_change();

CREATE OR REPLACE FUNCTION public.prospects_log_initial_stage()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.prospect_stage_history (prospect_id, from_stage, to_stage, changed_by)
  VALUES (NEW.id, NULL, NEW.stage, auth.uid());
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_prospects_initial_stage
AFTER INSERT ON public.prospects
FOR EACH ROW EXECUTE FUNCTION public.prospects_log_initial_stage();

-- Every new public-site lead also becomes a prospect automatically, with no
-- change needed to the existing contact-form code path that writes to
-- `leads`. SECURITY DEFINER so it runs regardless of who/what inserted the
-- lead (the public contact form runs unauthenticated).
CREATE OR REPLACE FUNCTION public.leads_create_prospect()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.prospects (
    lead_id, business_name, contact_name, email, phone, notes,
    acquisition_channel, linked_store_id, stage
  )
  VALUES (
    NEW.id,
    coalesce(NEW.name, 'Unknown business'),
    NEW.name,
    NEW.email,
    NEW.phone,
    NEW.message,
    NEW.source,
    NEW.store_id,
    CASE WHEN NEW.store_id IS NOT NULL THEN 'converted' ELSE 'identified' END
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_leads_create_prospect
AFTER INSERT ON public.leads
FOR EACH ROW EXECUTE FUNCTION public.leads_create_prospect();

-- One-time, idempotent backfill of every lead that existed before this
-- migration. Safe to re-run: skips any lead that already has a prospect.
INSERT INTO public.prospects (
  lead_id, business_name, contact_name, email, phone, notes,
  acquisition_channel, linked_store_id, stage, created_at
)
SELECT
  l.id,
  coalesce(l.name, 'Unknown business'),
  l.name,
  l.email,
  l.phone,
  l.message,
  l.source,
  l.store_id,
  CASE WHEN l.store_id IS NOT NULL THEN 'converted' ELSE 'identified' END,
  l.created_at
FROM public.leads l
WHERE NOT EXISTS (SELECT 1 FROM public.prospects p WHERE p.lead_id = l.id);

COMMIT;

-- Stage-trigger smoke test, run and cleaned up as its own statements (not
-- embedded in the verification SELECT, so a multi-row edge case there can
-- never turn into a scalar-subquery error).
DO $$
DECLARE
  v_id uuid;
BEGIN
  INSERT INTO public.prospects (business_name, stage) VALUES ('__migration_test__', 'identified')
    RETURNING id INTO v_id;
  UPDATE public.prospects SET stage = 'contacted' WHERE id = v_id;
  IF (SELECT count(*) FROM public.prospect_stage_history
      WHERE prospect_id = v_id AND to_stage = 'contacted') <> 1 THEN
    RAISE EXCEPTION 'Stage-history trigger did not fire as expected';
  END IF;
  DELETE FROM public.prospects WHERE id = v_id;
END $$;

-- ============================================================
-- Verification: expect every row true, failed_checks empty.
-- ============================================================
SELECT
  bool_and(ok) AS all_true,
  coalesce(array_agg(check_name) FILTER (WHERE NOT ok), ARRAY[]::text[]) AS failed_checks
FROM (
  SELECT 'every existing lead has exactly one prospect' AS check_name,
    (SELECT count(*) FROM public.leads) = (
      SELECT count(*) FROM public.prospects WHERE lead_id IS NOT NULL
    ) AS ok
  UNION ALL
  SELECT 'no duplicate prospects per lead',
    NOT EXISTS (
      SELECT lead_id FROM public.prospects WHERE lead_id IS NOT NULL
      GROUP BY lead_id HAVING count(*) > 1
    )
  UNION ALL
  SELECT 'RLS enabled on all 3 new tables',
    (SELECT bool_and(relrowsecurity) FROM pg_class
     WHERE relname IN ('prospects', 'prospect_activities', 'prospect_stage_history')
       AND relnamespace = 'public'::regnamespace)
  UNION ALL
  SELECT 'no leftover smoke-test rows',
    NOT EXISTS (SELECT 1 FROM public.prospects WHERE business_name = '__migration_test__')
) checks;
