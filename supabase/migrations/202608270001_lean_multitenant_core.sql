-- Sales OS Lean: núcleo multiempresa para o Lab/Supabase.
-- Esta migração é versionada, mas NÃO deve ser aplicada em produção sem
-- revisão, backup e validação de isolamento no Docker Lab.

create extension if not exists pgcrypto;

create schema if not exists private;

create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  timezone text not null default 'America/Sao_Paulo',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.organization_members (
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('owner', 'manager', 'operator', 'analyst', 'viewer')),
  status text not null default 'active' check (status in ('active', 'invited', 'disabled')),
  created_at timestamptz not null default now(),
  primary key (organization_id, user_id)
);

create or replace function private.is_organization_member(target_organization_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.organization_members membership
    where membership.organization_id = target_organization_id
      and membership.user_id = auth.uid()
      and membership.status = 'active'
  );
$$;

create table if not exists public.channels (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  provider text not null check (provider in ('meta_cloud_api', 'waha', 'manual')),
  external_phone_number_id text,
  display_name text not null,
  status text not null default 'draft' check (status in ('draft', 'observer', 'active', 'paused', 'disabled')),
  ownership_epoch bigint not null default 0,
  outbound_mode text not null default 'stub' check (outbound_mode in ('stub', 'approval_required', 'active')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (provider, external_phone_number_id)
);

create table if not exists public.pipeline_stages (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  position integer not null check (position >= 0),
  is_terminal boolean not null default false,
  terminal_outcome text check (terminal_outcome in ('won', 'lost')),
  created_at timestamptz not null default now(),
  unique (organization_id, position)
);

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  channel_id uuid references public.channels(id) on delete set null,
  stage_id uuid references public.pipeline_stages(id) on delete set null,
  assigned_to uuid references auth.users(id) on delete set null,
  name text,
  normalized_phone text,
  status text not null default 'open' check (status in ('open', 'won', 'lost', 'archived')),
  outcome_reason text,
  value_cents integer check (value_cents is null or value_cents >= 0),
  last_interaction_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, normalized_phone)
);

create table if not exists public.lead_attributions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  lead_id uuid not null references public.leads(id) on delete cascade,
  source text not null check (source in ('meta_ads', 'instagram', 'whatsapp', 'manual', 'import')),
  campaign_id text,
  ad_set_id text,
  ad_id text,
  click_id text,
  raw jsonb not null default '{}'::jsonb,
  captured_at timestamptz not null default now()
);

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  channel_id uuid not null references public.channels(id) on delete restrict,
  lead_id uuid references public.leads(id) on delete set null,
  external_contact_id text not null,
  control_generation bigint not null default 0,
  assigned_to uuid references auth.users(id) on delete set null,
  status text not null default 'open' check (status in ('open', 'pending', 'resolved', 'spam')),
  last_message_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (channel_id, external_contact_id)
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  direction text not null check (direction in ('inbound', 'outbound')),
  sender_kind text not null check (sender_kind in ('customer', 'operator', 'agent', 'system')),
  body text,
  external_message_id text,
  provider_timestamp timestamptz,
  status text not null default 'accepted' check (status in ('accepted', 'queued', 'sent', 'delivered', 'read', 'failed')),
  raw jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (conversation_id, external_message_id)
);

create table if not exists public.follow_up_rules (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  trigger_type text not null check (trigger_type in ('stage_entered', 'inactivity', 'manual')),
  delay_minutes integer not null default 0 check (delay_minutes >= 0),
  action jsonb not null,
  enabled boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.outbox_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  aggregate_type text not null,
  aggregate_id uuid not null,
  event_type text not null,
  payload jsonb not null,
  idempotency_key text not null unique,
  status text not null default 'pending' check (status in ('pending', 'processing', 'succeeded', 'failed', 'dead_letter')),
  available_at timestamptz not null default now(),
  attempts integer not null default 0,
  last_error text,
  created_at timestamptz not null default now(),
  processed_at timestamptz
);

create table if not exists public.audit_log (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  before_data jsonb,
  after_data jsonb,
  request_id text,
  created_at timestamptz not null default now()
);

create index if not exists leads_organization_status_idx on public.leads (organization_id, status);
create index if not exists conversations_organization_status_idx on public.conversations (organization_id, status, last_message_at desc);
create index if not exists messages_conversation_created_idx on public.messages (conversation_id, created_at asc);
create index if not exists outbox_events_dispatch_idx on public.outbox_events (status, available_at asc);

alter table public.organizations enable row level security;
alter table public.organization_members enable row level security;
alter table public.channels enable row level security;
alter table public.pipeline_stages enable row level security;
alter table public.leads enable row level security;
alter table public.lead_attributions enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.follow_up_rules enable row level security;
alter table public.outbox_events enable row level security;
alter table public.audit_log enable row level security;

create policy "organization members can read organization" on public.organizations
  for select using (private.is_organization_member(id));
create policy "organization members can read memberships" on public.organization_members
  for select using (private.is_organization_member(organization_id));

create policy "members manage channels" on public.channels for all
  using (private.is_organization_member(organization_id))
  with check (private.is_organization_member(organization_id));
create policy "members manage stages" on public.pipeline_stages for all
  using (private.is_organization_member(organization_id))
  with check (private.is_organization_member(organization_id));
create policy "members manage leads" on public.leads for all
  using (private.is_organization_member(organization_id))
  with check (private.is_organization_member(organization_id));
create policy "members manage attribution" on public.lead_attributions for all
  using (private.is_organization_member(organization_id))
  with check (private.is_organization_member(organization_id));
create policy "members manage conversations" on public.conversations for all
  using (private.is_organization_member(organization_id))
  with check (private.is_organization_member(organization_id));
create policy "members manage messages" on public.messages for all
  using (private.is_organization_member(organization_id))
  with check (private.is_organization_member(organization_id));
create policy "members manage follow up rules" on public.follow_up_rules for all
  using (private.is_organization_member(organization_id))
  with check (private.is_organization_member(organization_id));
create policy "members read outbox events" on public.outbox_events for select
  using (private.is_organization_member(organization_id));
create policy "members read audit log" on public.audit_log for select
  using (private.is_organization_member(organization_id));
