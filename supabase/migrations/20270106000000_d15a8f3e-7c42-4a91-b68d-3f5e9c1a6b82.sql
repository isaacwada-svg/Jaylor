-- Stage 5 of the growth/CRM build: CSV import/export for prospects.
--
-- Export needs no schema change (it's a client-side read of prospects the
-- caller can already see via existing RLS). Import needs a way to group the
-- rows a single CSV brought in, so a bad import can be rolled back as a unit
-- without touching prospects a user entered or imported separately.

BEGIN;

create table if not exists public.prospect_import_batches (
  id uuid primary key default gen_random_uuid(),
  filename text,
  row_count integer not null default 0,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  rolled_back_at timestamptz
);

alter table public.prospect_import_batches enable row level security;

drop policy if exists "growth staff manage import batches" on public.prospect_import_batches;
create policy "growth staff manage import batches"
  on public.prospect_import_batches
  for all
  using (public.admin_my_role() in ('super_admin', 'admin', 'growth_admin'))
  with check (public.admin_my_role() in ('super_admin', 'admin', 'growth_admin'));

alter table public.prospects
  add column if not exists import_batch_id uuid references public.prospect_import_batches(id) on delete set null;

create index if not exists idx_prospects_import_batch_id on public.prospects(import_batch_id);

-- Bulk import/rollback is a growth-admin-level capability (higher blast
-- radius than editing one prospect), matching the scoring-rules and Growth
-- tab gating already used elsewhere in this build -- not every role that can
-- create a single prospect should be able to bulk-delete hundreds at once.
create or replace function public.admin_rollback_prospect_import(p_batch_id uuid)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_deleted integer;
begin
  if public.admin_my_role() not in ('super_admin', 'admin', 'growth_admin') then
    raise exception 'Not authorized';
  end if;

  if exists (
    select 1 from public.prospect_import_batches
    where id = p_batch_id and rolled_back_at is not null
  ) then
    raise exception 'This import was already rolled back';
  end if;

  delete from public.prospects where import_batch_id = p_batch_id;
  get diagnostics v_deleted = row_count;

  update public.prospect_import_batches
  set rolled_back_at = now()
  where id = p_batch_id;

  return v_deleted;
end;
$$;

revoke all on function public.admin_rollback_prospect_import(uuid) from public;
grant execute on function public.admin_rollback_prospect_import(uuid) to authenticated;

COMMIT;

-- Smoke test: create a batch, insert two prospects tagged to it, roll it
-- back, and assert both were removed and the batch is marked rolled back.
-- Runs as its own statement block so a failure here is unambiguous and the
-- final verification SELECT stays a simple, safe read.
do $$
declare
  v_batch_id uuid;
  v_user_id uuid;
  v_remaining integer;
  v_deleted_count integer;
begin
  select id into v_user_id from auth.users limit 1;
  if v_user_id is null then
    raise notice 'Skipping smoke test: no auth.users row exists in this environment';
    return;
  end if;

  insert into public.prospect_import_batches (filename, row_count, created_by)
  values ('__migration_smoke_test__.csv', 2, v_user_id)
  returning id into v_batch_id;

  insert into public.prospects (business_name, created_by, import_batch_id)
  values
    ('__smoke_test_import_a__', v_user_id, v_batch_id),
    ('__smoke_test_import_b__', v_user_id, v_batch_id);

  select public.admin_rollback_prospect_import(v_batch_id) into v_deleted_count;
  assert v_deleted_count = 2, 'expected rollback to delete exactly 2 prospects';

  select count(*) into v_remaining
  from public.prospects
  where import_batch_id = v_batch_id;
  assert v_remaining = 0, 'expected 0 prospects left after rollback';

  assert exists (
    select 1 from public.prospect_import_batches
    where id = v_batch_id and rolled_back_at is not null
  ), 'expected batch to be marked rolled back';

  delete from public.prospect_import_batches where id = v_batch_id;
end $$;

SELECT
  bool_and(ok) AS all_true,
  coalesce(array_agg(check_name) FILTER (WHERE NOT ok), ARRAY[]::text[]) AS failed_checks
FROM (
  SELECT 'prospect_import_batches table exists' AS check_name,
    EXISTS (
      SELECT 1 FROM information_schema.tables
      WHERE table_schema = 'public' AND table_name = 'prospect_import_batches'
    ) AS ok
  UNION ALL
  SELECT 'prospects.import_batch_id column exists',
    EXISTS (
      SELECT 1 FROM information_schema.columns
      WHERE table_schema = 'public' AND table_name = 'prospects' AND column_name = 'import_batch_id'
    )
  UNION ALL
  SELECT 'RLS enabled on prospect_import_batches',
    (SELECT relrowsecurity FROM pg_class
     WHERE relname = 'prospect_import_batches' AND relnamespace = 'public'::regnamespace)
  UNION ALL
  SELECT 'admin_rollback_prospect_import exists and is SECURITY DEFINER',
    EXISTS (
      SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
      WHERE n.nspname = 'public' AND p.proname = 'admin_rollback_prospect_import' AND p.prosecdef
    )
  UNION ALL
  SELECT 'no leftover smoke-test rows',
    NOT EXISTS (SELECT 1 FROM public.prospect_import_batches WHERE filename = '__migration_smoke_test__.csv')
    AND NOT EXISTS (
      SELECT 1 FROM public.prospects
      WHERE business_name IN ('__smoke_test_import_a__', '__smoke_test_import_b__')
    )
) checks;
