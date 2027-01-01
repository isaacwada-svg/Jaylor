-- Stage 1 of the approved growth/CRM build: widen the internal platform-team
-- role model from 3 roles (super_admin/admin/support) to 8, for the internal
-- functions the user specified (Growth Admin, Sales Representative, Customer
-- Success Representative, Partnership Manager, Academy Administrator --
-- 'admin' and 'support' already exist and are simply relabeled "Platform
-- Admin" / "Support Representative" in the UI, not renamed here, since
-- renaming the stored value would be a breaking change for every existing
-- row; display labels are a frontend concern, not a migration concern).
--
-- Deliberately does NOT touch tab-visibility/permission logic -- this
-- migration only widens what role VALUES are legal to assign. The actual
-- per-role access restrictions (e.g. a Sales Representative never seeing
-- billing/financial tabs) are a separate change layered on top of the
-- modularized admin tabs, so this change and the frontend refactor can be
-- verified independently, per the user's explicit request to keep
-- refactoring and new functionality separable.
--
-- Ambassadors and referral partners are deliberately NOT a platform_admins
-- role at all -- per the user's explicit instruction, external partners get
-- no access to this internal portal; a separate restricted partner-access
-- model is out of scope for this migration.

BEGIN;

ALTER TABLE public.platform_admins DROP CONSTRAINT IF EXISTS platform_admins_role_check;
ALTER TABLE public.platform_admins
  ADD CONSTRAINT platform_admins_role_check CHECK (role IN (
    'super_admin',
    'admin',
    'support',
    'growth_admin',
    'sales_rep',
    'customer_success',
    'partnership_manager',
    'academy_admin'
  ));

-- Only a super admin can add/reassign team members, and only a super admin
-- can manage their own row -- unchanged from the existing model. The only
-- change here is the set of role values these two functions accept.
CREATE OR REPLACE FUNCTION public.admin_add_team_member(p_email text, p_role text, p_label text DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_caller_role text;
  v_user_id uuid;
BEGIN
  SELECT role INTO v_caller_role FROM public.platform_admins WHERE user_id = auth.uid();
  IF v_caller_role IS DISTINCT FROM 'super_admin' THEN
    RAISE EXCEPTION 'Only a super admin can add team members';
  END IF;
  IF p_role NOT IN ('admin', 'support', 'growth_admin', 'sales_rep', 'customer_success', 'partnership_manager', 'academy_admin') THEN
    RAISE EXCEPTION 'Not a valid team role';
  END IF;

  SELECT id INTO v_user_id FROM auth.users WHERE lower(email) = lower(trim(p_email));
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'No Jaylor account found for that email -- they need to sign up first';
  END IF;

  INSERT INTO public.platform_admins (user_id, role, label, invited_by)
  VALUES (v_user_id, p_role, nullif(trim(p_label), ''), auth.uid())
  ON CONFLICT (user_id) DO UPDATE
    SET role = excluded.role, label = coalesce(excluded.label, public.platform_admins.label)
    WHERE public.platform_admins.role <> 'super_admin';

  RETURN jsonb_build_object('user_id', v_user_id);
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_update_team_role(p_user_id uuid, p_role text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_caller_role text;
  v_target_role text;
BEGIN
  SELECT role INTO v_caller_role FROM public.platform_admins WHERE user_id = auth.uid();
  IF v_caller_role IS DISTINCT FROM 'super_admin' THEN
    RAISE EXCEPTION 'Only a super admin can change team roles';
  END IF;
  IF p_role NOT IN ('admin', 'support', 'growth_admin', 'sales_rep', 'customer_success', 'partnership_manager', 'academy_admin') THEN
    RAISE EXCEPTION 'Not a valid team role';
  END IF;

  SELECT role INTO v_target_role FROM public.platform_admins WHERE user_id = p_user_id;
  IF v_target_role IS NULL THEN
    RAISE EXCEPTION 'That person is not on the team';
  END IF;
  IF v_target_role = 'super_admin' AND p_user_id <> auth.uid() THEN
    RAISE EXCEPTION 'A super admin''s own access can only be changed by themselves';
  END IF;
  IF v_target_role = 'super_admin'
    AND (SELECT count(*) FROM public.platform_admins WHERE role = 'super_admin') <= 1 THEN
    RAISE EXCEPTION 'At least one super admin must remain';
  END IF;

  UPDATE public.platform_admins SET role = p_role WHERE user_id = p_user_id;
END;
$$;

COMMIT;

-- ============================================================
-- Verification: expect every row true, failed_checks empty.
-- ============================================================
SELECT
  bool_and(ok) AS all_true,
  coalesce(array_agg(check_name) FILTER (WHERE NOT ok), ARRAY[]::text[]) AS failed_checks
FROM (
  SELECT 'role constraint accepts all 8 roles' AS check_name,
    NOT EXISTS (
      SELECT 1 FROM unnest(ARRAY['super_admin','admin','support','growth_admin','sales_rep','customer_success','partnership_manager','academy_admin']) r
      WHERE NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'platform_admins_role_check'
          AND pg_get_constraintdef(oid) LIKE '%' || r || '%'
      )
    ) AS ok
  UNION ALL
  SELECT 'admin_add_team_member still exists and is SECURITY DEFINER',
    EXISTS (
      SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
      WHERE n.nspname = 'public' AND p.proname = 'admin_add_team_member' AND p.prosecdef
    )
  UNION ALL
  SELECT 'admin_update_team_role still exists and is SECURITY DEFINER',
    EXISTS (
      SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
      WHERE n.nspname = 'public' AND p.proname = 'admin_update_team_role' AND p.prosecdef
    )
  UNION ALL
  SELECT 'existing super_admin rows untouched',
    (SELECT count(*) FROM public.platform_admins WHERE role = 'super_admin') >= 1
) checks;
