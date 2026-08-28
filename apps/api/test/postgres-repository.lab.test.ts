import { randomUUID } from 'node:crypto';
import { Pool } from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { PostgresRepository } from '../src/postgres-repository.js';
import { buildServer } from '../src/server.js';

const adminUrl = process.env.LAB_DATABASE_ADMIN_URL;
const appUrl = process.env.LAB_DATABASE_APP_URL;
const runLabTest = Boolean(adminUrl && appUrl);
const describeLab = runLabTest ? describe : describe.skip;

describeLab('Postgres repository Lab proof', () => {
  const admin = new Pool({ connectionString: adminUrl });
  const actorA = randomUUID();
  const actorB = randomUUID();
  const organizationA = randomUUID();
  const organizationB = randomUUID();
  let app: Awaited<ReturnType<typeof buildServer>>;

  beforeAll(async () => {
    const suffix = randomUUID().slice(0, 8);
    await admin.query('insert into auth.users (id, email) values ($1, $2), ($3, $4)', [actorA, `actor-a-${suffix}@lab.invalid`, actorB, `actor-b-${suffix}@lab.invalid`]);
    await admin.query('insert into public.organizations (id, name, slug) values ($1, $2, $3), ($4, $5, $6)', [organizationA, 'API Lab A', `api-lab-a-${suffix}`, organizationB, 'API Lab B', `api-lab-b-${suffix}`]);
    await admin.query('insert into public.organization_members (organization_id, user_id, role) values ($1, $2, $3), ($4, $5, $6)', [organizationA, actorA, 'operator', organizationB, actorB, 'operator']);
    app = await buildServer(new PostgresRepository(appUrl!));
  });

  afterAll(async () => {
    await app?.close();
    await admin.query('delete from public.organizations where id = any($1::uuid[])', [[organizationA, organizationB]]);
    await admin.query('delete from auth.users where id = any($1::uuid[])', [[actorA, actorB]]);
    await admin.end();
  });

  it('persists only within the actor membership boundary', async () => {
    const actorAHeaders = { 'x-organization-id': organizationA, 'x-lab-actor-id': actorA };
    const created = await app.inject({
      method: 'POST',
      url: '/v1/pipeline/leads',
      headers: actorAHeaders,
      payload: { name: 'Lead persistido', phone: '+55 49 99999-0001', source: 'manual' },
    });
    expect(created.statusCode).toBe(201);

    const visibleToA = await app.inject({ method: 'GET', url: '/v1/pipeline/leads', headers: actorAHeaders });
    expect(visibleToA.statusCode).toBe(200);
    expect(visibleToA.json().data).toHaveLength(1);

    const crossOrgRead = await app.inject({
      method: 'GET',
      url: '/v1/pipeline/leads',
      headers: { 'x-organization-id': organizationB, 'x-lab-actor-id': actorA },
    });
    expect(crossOrgRead.statusCode).toBe(200);
    expect(crossOrgRead.json().data).toEqual([]);

    const crossOrgWrite = await app.inject({
      method: 'POST',
      url: '/v1/pipeline/leads',
      headers: { 'x-organization-id': organizationB, 'x-lab-actor-id': actorA },
      payload: { name: 'Lead proibido', phone: '+55 49 99999-0002', source: 'manual' },
    });
    expect(crossOrgWrite.statusCode).toBe(403);
    expect(crossOrgWrite.json().error.code).toBe('FORBIDDEN');
  });
});
