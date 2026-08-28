-- Adds the API-facing fields without changing the initial tenant schema.
-- Apply after 202608270001_lean_multitenant_core.sql.

alter table public.leads
  add column if not exists source text not null default 'manual'
    check (source in ('meta_ads', 'instagram', 'whatsapp', 'manual', 'import')),
  add column if not exists stage text not null default 'new'
    check (stage in ('new', 'qualified', 'scheduled', 'won', 'lost'));

create index if not exists leads_organization_stage_idx
  on public.leads (organization_id, stage, updated_at desc);
