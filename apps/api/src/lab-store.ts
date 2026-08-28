import { randomUUID } from 'node:crypto';
import type { Conversation, CreateConversationInput, CreateLeadInput, Lead } from '@sales-os-lean/contracts';
import type { LeanRepository } from './repository.js';

const now = () => new Date().toISOString();

export class LabStore implements LeanRepository {
  private readonly leads = new Map<string, Lead>();
  private readonly conversations = new Map<string, Conversation>();

  async listLeads(organizationId: string, _actorId: string): Promise<Lead[]> {
    return [...this.leads.values()].filter((lead) => lead.organizationId === organizationId);
  }

  async createLead(organizationId: string, _actorId: string, input: CreateLeadInput): Promise<Lead> {
    const createdAt = now();
    const lead: Lead = {
      id: randomUUID(),
      organizationId,
      name: input.name,
      phone: input.phone.replace(/\D/g, ''),
      source: input.source,
      stage: 'new',
      assignedTo: input.assignedTo ?? null,
      createdAt,
      updatedAt: createdAt,
    };
    this.leads.set(lead.id, lead);
    return lead;
  }

  async updateLeadStage(organizationId: string, _actorId: string, leadId: string, stage: Lead['stage']): Promise<Lead | undefined> {
    const lead = this.leads.get(leadId);
    if (!lead || lead.organizationId !== organizationId) return undefined;
    const updated = { ...lead, stage, updatedAt: now() };
    this.leads.set(leadId, updated);
    return updated;
  }

  async listConversations(organizationId: string, _actorId: string): Promise<Conversation[]> {
    return [...this.conversations.values()].filter((conversation) => conversation.organizationId === organizationId);
  }

  async createConversation(organizationId: string, _actorId: string, input: CreateConversationInput): Promise<Conversation> {
    const createdAt = now();
    const conversation: Conversation = {
      id: randomUUID(),
      organizationId,
      contactPhone: input.contactPhone.replace(/\D/g, ''),
      leadId: input.leadId,
      status: 'open',
      assignedTo: input.assignedTo ?? null,
      controlGeneration: 0,
      createdAt,
      updatedAt: createdAt,
    };
    this.conversations.set(conversation.id, conversation);
    return conversation;
  }
}
