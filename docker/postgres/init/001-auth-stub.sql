-- Docker Lab only. This is a minimal Supabase Auth compatibility seam so the
-- migration's auth.uid()-based RLS policies can be proved against local Postgres.
-- It is not part of the migration and must never be applied to a remote database.

create schema if not exists auth;

create table if not exists auth.users (
  id uuid primary key,
  email text
);

create or replace function auth.uid()
returns uuid
language sql
stable
as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid;
$$;

do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'lean_app') then
    create role lean_app login password 'lean_app';
  end if;
end;
$$;

grant usage on schema public, auth to lean_app;
grant select on auth.users to lean_app;
