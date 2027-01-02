-- Stage 4 of the approved growth/CRM build: acquisition-channel tracking,
-- growth metrics (MRR/conversion/CAC), an acquisition funnel, and a
-- sales-performance dashboard. All four RPCs below are read-only and
-- restricted to super_admin/admin/growth_admin -- company-wide growth
-- numbers, not something a single sales rep needs to see in full.
--
-- "Internal" store exclusion: this codebase has no is_demo/is_test flag on
-- stores, but every store owned by someone already on the platform_admins
-- table is, by construction, the Jaylor team's own account -- a real,
-- explainable signal, used here instead of a fragile name/slug guess.

CREATE OR REPLACE FUNCTION public.admin_acquisition_funnel()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF public.admin_my_role() NOT IN ('super_admin', 'admin', 'growth_admin') THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;

  RETURN (
    SELECT coalesce(jsonb_object_agg(stage, n), '{}'::jsonb)
    FROM (
      SELECT stage, count(*) AS n FROM public.prospects GROUP BY stage
    ) s
  );
END;
$$;
REVOKE EXECUTE ON FUNCTION public.admin_acquisition_funnel() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_acquisition_funnel() TO authenticated;

CREATE OR REPLACE FUNCTION public.admin_acquisition_channels()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF public.admin_my_role() NOT IN ('super_admin', 'admin', 'growth_admin') THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;

  RETURN (
    SELECT coalesce(jsonb_agg(jsonb_build_object(
      'channel', coalesce(acquisition_channel, 'Unknown'),
      'total', total,
      'converted', converted,
      'lost', lost
    ) ORDER BY total DESC), '[]'::jsonb)
    FROM (
      SELECT
        acquisition_channel,
        count(*) AS total,
        count(*) FILTER (WHERE stage = 'converted') AS converted,
        count(*) FILTER (WHERE stage = 'lost') AS lost
      FROM public.prospects
      GROUP BY acquisition_channel
    ) c
  );
END;
$$;
REVOKE EXECUTE ON FUNCTION public.admin_acquisition_channels() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_acquisition_channels() TO authenticated;

CREATE OR REPLACE FUNCTION public.admin_growth_metrics()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_mrr numeric := 0;
  v_mrr_excluded_count integer := 0;
  v_paying_store_count integer := 0;
  v_payments_this_month numeric := 0;
  v_total_prospects integer := 0;
  v_converted_prospects integer := 0;
  v_new_prospects_this_month integer := 0;
  v_new_customers_this_month integer := 0;
BEGIN
  IF public.admin_my_role() NOT IN ('super_admin', 'admin', 'growth_admin') THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;

  -- MRR: active, trial-ended, currently-paid-up stores not owned by the
  -- Jaylor team, normalized to a monthly figure from the plans price list
  -- (a quarterly price is divided by 3). A plan with neither price_monthly
  -- nor price_quarterly set is real missing data, not a zero -- it's
  -- counted and excluded rather than guessed at.
  WITH paying AS (
    SELECT
      CASE
        WHEN p.price_monthly IS NOT NULL THEN p.price_monthly
        WHEN p.price_quarterly IS NOT NULL THEN p.price_quarterly / 3.0
        ELSE NULL
      END AS monthly_value
    FROM public.stores s
    JOIN public.plans p ON p.code = s.plan_code
    WHERE s.is_active
      AND s.plan_code <> 'free'
      AND s.trial_ends_at < now()
      AND (s.plan_paid_until IS NULL OR s.plan_paid_until >= now())
      AND s.owner_id NOT IN (SELECT user_id FROM public.platform_admins)
  )
  SELECT
    coalesce(sum(monthly_value), 0),
    count(*) FILTER (WHERE monthly_value IS NULL),
    count(*)
  INTO v_mrr, v_mrr_excluded_count, v_paying_store_count
  FROM paying;

  SELECT coalesce(sum(pp.amount), 0)
  INTO v_payments_this_month
  FROM public.plan_payments pp
  JOIN public.stores s ON s.id = pp.store_id
  WHERE pp.status = 'success'
    AND pp.paid_at >= date_trunc('month', now())
    AND s.owner_id NOT IN (SELECT user_id FROM public.platform_admins);

  SELECT count(*), count(*) FILTER (WHERE stage = 'converted')
  INTO v_total_prospects, v_converted_prospects
  FROM public.prospects;

  SELECT count(*) INTO v_new_prospects_this_month
  FROM public.prospects WHERE created_at >= date_trunc('month', now());

  SELECT count(*) INTO v_new_customers_this_month
  FROM public.prospects
  WHERE stage = 'converted' AND converted_at >= date_trunc('month', now());

  RETURN jsonb_build_object(
    'mrr', v_mrr,
    'mrr_excluded_plan_count', v_mrr_excluded_count,
    'mrr_paying_store_count', v_paying_store_count,
    'payments_this_month', v_payments_this_month,
    'total_prospects', v_total_prospects,
    'converted_prospects', v_converted_prospects,
    'conversion_rate', CASE WHEN v_total_prospects > 0
      THEN round((v_converted_prospects::numeric / v_total_prospects) * 100, 1)
      ELSE NULL END,
    'new_prospects_this_month', v_new_prospects_this_month,
    'new_customers_this_month', v_new_customers_this_month,
    -- No ad/marketing spend is tracked anywhere in this system, so CAC is
    -- genuinely not computable -- reported as such rather than invented.
    'cac', jsonb_build_object(
      'insufficient_data', true,
      'reason', 'Marketing/acquisition spend is not tracked anywhere in Jaylor yet.'
    )
  );
END;
$$;
REVOKE EXECUTE ON FUNCTION public.admin_growth_metrics() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_growth_metrics() TO authenticated;

CREATE OR REPLACE FUNCTION public.admin_sales_performance()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF public.admin_my_role() NOT IN ('super_admin', 'admin', 'growth_admin') THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;

  RETURN (
    SELECT coalesce(jsonb_agg(jsonb_build_object(
      'user_id', pa.user_id,
      'email', u.email,
      'full_name', u.raw_user_meta_data ->> 'full_name',
      'role', pa.role,
      'assigned_total', coalesce(pr.assigned_total, 0),
      'assigned_open', coalesce(pr.assigned_open, 0),
      'converted', coalesce(pr.converted, 0),
      'lost', coalesce(pr.lost, 0),
      'avg_days_to_convert', pr.avg_days_to_convert,
      'activities_last_30d', coalesce(act.activity_count, 0)
    ) ORDER BY coalesce(pr.converted, 0) DESC), '[]'::jsonb)
    FROM public.platform_admins pa
    JOIN auth.users u ON u.id = pa.user_id
    LEFT JOIN (
      SELECT
        assigned_to,
        count(*) AS assigned_total,
        count(*) FILTER (WHERE stage NOT IN ('converted', 'lost')) AS assigned_open,
        count(*) FILTER (WHERE stage = 'converted') AS converted,
        count(*) FILTER (WHERE stage = 'lost') AS lost,
        round(avg(extract(epoch FROM (converted_at - created_at)) / 86400.0)
          FILTER (WHERE stage = 'converted'), 1) AS avg_days_to_convert
      FROM public.prospects
      WHERE assigned_to IS NOT NULL
      GROUP BY assigned_to
    ) pr ON pr.assigned_to = pa.user_id
    LEFT JOIN (
      SELECT pa2.created_by, count(*) AS activity_count
      FROM public.prospect_activities pa2
      WHERE pa2.created_at >= now() - interval '30 days'
      GROUP BY pa2.created_by
    ) act ON act.created_by = pa.user_id
    WHERE pa.role IN ('sales_rep', 'customer_success', 'growth_admin')
  );
END;
$$;
REVOKE EXECUTE ON FUNCTION public.admin_sales_performance() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_sales_performance() TO authenticated;

-- ============================================================
-- Verification: expect every row true, failed_checks empty.
-- ============================================================
SELECT
  bool_and(ok) AS all_true,
  coalesce(array_agg(check_name) FILTER (WHERE NOT ok), ARRAY[]::text[]) AS failed_checks
FROM (
  SELECT 'all 4 functions exist and are SECURITY DEFINER' AS check_name,
    (SELECT count(*) FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
     WHERE n.nspname = 'public' AND p.prosecdef
       AND p.proname IN ('admin_acquisition_funnel', 'admin_acquisition_channels',
                          'admin_growth_metrics', 'admin_sales_performance')) = 4 AS ok
  UNION ALL
  SELECT 'admin_growth_metrics runs without error and returns cac.insufficient_data',
    (SELECT (public.admin_growth_metrics() -> 'cac' ->> 'insufficient_data')::boolean)
  UNION ALL
  SELECT 'admin_acquisition_funnel runs without error',
    (SELECT public.admin_acquisition_funnel() IS NOT NULL)
  UNION ALL
  SELECT 'admin_acquisition_channels runs without error',
    (SELECT public.admin_acquisition_channels() IS NOT NULL)
  UNION ALL
  SELECT 'admin_sales_performance runs without error',
    (SELECT public.admin_sales_performance() IS NOT NULL)
) checks;
