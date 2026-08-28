-- Proves two independent organization contexts cannot read or mutate each
-- other's lead data. It runs only in the Docker Lab and rolls its fixtures back.

begin;

insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'operator-a@lab.invalid'),
  ('22222222-2222-2222-2222-222222222222', 'operator-b@lab.invalid');

insert into public.organizations (id, name, slug) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Organization A', 'organization-a-lab'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Organization B', 'organization-b-lab');

insert into public.organization_members (organization_id, user_id, role) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111', 'operator'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '22222222-2222-2222-2222-222222222222', 'operator');

insert into public.leads (id, organization_id, name, normalized_phone) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-000000000001', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Lead A', '+550000000001'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-000000000001', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Lead B', '+550000000002');

set role lean_app;
select set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false);

do $$
declare
  visible_leads integer;
  cross_org_updates integer;
begin
  select count(*) into visible_leads from public.leads;
  if visible_leads <> 1 then
    raise exception 'RLS failure: operator A can see % leads, expected 1', visible_leads;
  end if;

  update public.leads
  set name = 'forbidden mutation'
  where organization_id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb';
  get diagnostics cross_org_updates = row_count;
  if cross_org_updates <> 0 then
    raise exception 'RLS failure: operator A updated % cross-org leads', cross_org_updates;
  end if;
end;
$$;

reset role;
rollback;

select 'RLS organization isolation passed' as result;
