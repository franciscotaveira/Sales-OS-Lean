import type { Conversation, CreateConversationInput, CreateLeadInput, Lead } from '@sales-os-lean/contracts';

/**
 * Boundary between HTTP and storage. Every operation carries both the requested
 * organization and the authenticated actor: Postgres validates that relation via RLS.
 */
export interface LeanRepository {
  listLeads(organizationId: string, actorId: string): Promise<Lead[]>;
  createLead(organizationId: string, actorId: string, input: CreateLeadInput): Promise<Lead>;
  updateLeadStage(organizationId: string, actorId: string, leadId: string, stage: Lead['stage']): Promise<Lead | undefined>;
  listConversations(organizationId: string, actorId: string): Promise<Conversation[]>;
  createConversation(organizationId: string, actorId: string, input: CreateConversationInput): Promise<Conversation>;
  close?(): Promise<void>;
}
