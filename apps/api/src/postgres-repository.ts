import { Pool, type PoolClient } from 'pg';
import type { Conversation, CreateConversationInput, CreateLeadInput, Lead } from '@sales-os-lean/contracts';
import type { LeanRepository } from './repository.js';

type LeadRow = {
  id: string;
  organization_id: string;
  name: string;
  normalized_phone: string;
  source: Lead['source'];
  stage: Lead['stage'];
  assigned_to: string | null;
  created_at: Date;
  updated_at: Date;
};

type ConversationRow = {
  id: string;
  organization_id: string;
  lead_id: string | null;
  external_contact_id: string;
  status: Conversation['status'];
  assigned_to: string | null;
  control_generation: string;
  created_at: Date;
  updated_at: Date;
};

const toIso = (date: Date) => date.toISOString();

function toLead(row: LeadRow): Lead {
  return {
    id: row.id,
    organizationId: row.organization_id,
    name: row.name,
    phone: row.normalized_phone,
    source: row.source,
    stage: row.stage,
    assignedTo: row.assigned_to,
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  };
}

function toConversation(row: ConversationRow): Conversation {
  return {
    id: row.id,
    organizationId: row.organization_id,
    leadId: row.lead_id,
    contactPhone: row.external_contact_id,
    status: row.status,
    assignedTo: row.assigned_to,
    controlGeneration: Number(row.control_generation),
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  };
}

/**
 * Uses a non-owner database role. Each query is executed in a transaction that
 * sets the actor claim only for that transaction, allowing auth.uid()-based RLS
 * to enforce membership independently from the HTTP organization parameter.
 */
export class PostgresRepository implements LeanRepository {
  private readonly pool: Pool;

  constructor(connectionString: string) {
    this.pool = new Pool({ connectionString, max: 10 });
  }

  private async withActor<T>(actorId: string, callback: (client: PoolClient) => Promise<T>): Promise<T> {
    const client = await this.pool.connect();
    try {
      await client.query('begin');
      await client.query("select set_config('request.jwt.claim.sub', $1, true)", [actorId]);
      const result = await callback(client);
      await client.query('commit');
      return result;
    } catch (error) {
      await client.query('rollback');
      throw error;
    } finally {
      client.release();
    }
  }

  async listLeads(organizationId: string, actorId: string): Promise<Lead[]> {
    return this.withActor(actorId, async (client) => {
      const result = await client.query<LeadRow>(
        `select id, organization_id, name, normalized_phone, source, stage, assigned_to, created_at, updated_at
         from public.leads where organization_id = $1 order by created_at desc`,
        [organizationId],
      );
      return result.rows.map(toLead);
    });
  }

  async createLead(organizationId: string, actorId: string, input: CreateLeadInput): Promise<Lead> {
    return this.withActor(actorId, async (client) => {
      const result = await client.query<LeadRow>(
        `insert into public.leads (organization_id, name, normalized_phone, source, stage, assigned_to)
         values ($1, $2, $3, $4, 'new', $5)
         returning id, organization_id, name, normalized_phone, source, stage, assigned_to, created_at, updated_at`,
        [organizationId, input.name, input.phone.replace(/\D/g, ''), input.source, input.assignedTo ?? null],
      );
      return toLead(result.rows[0]);
    });
  }

  async updateLeadStage(organizationId: string, actorId: string, leadId: string, stage: Lead['stage']): Promise<Lead | undefined> {
    return this.withActor(actorId, async (client) => {
      const result = await client.query<LeadRow>(
        `update public.leads set stage = $3, updated_at = now()
         where id = $1 and organization_id = $2
         returning id, organization_id, name, normalized_phone, source, stage, assigned_to, created_at, updated_at`,
        [leadId, organizationId, stage],
      );
      return result.rows[0] ? toLead(result.rows[0]) : undefined;
    });
  }

  async listConversations(organizationId: string, actorId: string): Promise<Conversation[]> {
    return this.withActor(actorId, async (client) => {
      const result = await client.query<ConversationRow>(
        `select id, organization_id, lead_id, external_contact_id, status, assigned_to, control_generation, created_at, updated_at
         from public.conversations where organization_id = $1 order by created_at desc`,
        [organizationId],
      );
      return result.rows.map(toConversation);
    });
  }

  async createConversation(organizationId: string, actorId: string, input: CreateConversationInput): Promise<Conversation> {
    return this.withActor(actorId, async (client) => {
      const result = await client.query<ConversationRow>(
        `insert into public.conversations (organization_id, channel_id, lead_id, external_contact_id, assigned_to)
         values ($1, $2, $3, $4, $5)
         returning id, organization_id, lead_id, external_contact_id, status, assigned_to, control_generation, created_at, updated_at`,
        [organizationId, input.channelId, input.leadId, input.contactPhone.replace(/\D/g, ''), input.assignedTo ?? null],
      );
      return toConversation(result.rows[0]);
    });
  }

  async close(): Promise<void> {
    await this.pool.end();
  }
}
