import { z } from 'zod';

export const ErrorCodeSchema = z.enum([
  'AUTH_REQUIRED',
  'FORBIDDEN',
  'NOT_FOUND',
  'VALIDATION_ERROR',
  'CONFLICT',
  'RATE_LIMITED',
  'INTEGRATION_UNAVAILABLE',
  'INTERNAL_ERROR',
]);

export const ErrorEnvelopeSchema = z.object({
  error: z.object({
    code: ErrorCodeSchema,
    message: z.string(),
    requestId: z.string(),
    details: z.record(z.unknown()).optional(),
  }),
});

export const HealthResponseSchema = z.object({
  status: z.literal('ok'),
  service: z.literal('sales-os-lean-api'),
  environment: z.string(),
  outboundMode: z.literal('stub'),
  capiMode: z.literal('disabled'),
});

export const OrganizationIdSchema = z.string().uuid();

export const SessionRoleSchema = z.enum(['ADMIN', 'VENDEDOR']);

/**
 * Claims that the API trusts to derive identity outside the Lab. `sub` is the
 * authenticated user (RLS actor), `orgId` is the organization scope, and `role`
 * is the coarse authorization tier. Populated only after the JWT signature is
 * verified; never trust these values before verification.
 */
export const SessionClaimsSchema = z.object({
  sub: z.string().uuid(),
  orgId: OrganizationIdSchema,
  role: SessionRoleSchema,
});

export const LeadStageSchema = z.enum(['new', 'qualified', 'scheduled', 'won', 'lost']);
export const ConversationStatusSchema = z.enum(['open', 'pending', 'resolved']);

export const LeadSchema = z.object({
  id: z.string().uuid(),
  organizationId: OrganizationIdSchema,
  name: z.string().min(1).max(160),
  phone: z.string().min(8).max(32),
  stage: LeadStageSchema,
  source: z.enum(['meta_ads', 'instagram', 'whatsapp', 'manual', 'import']),
  assignedTo: z.string().uuid().nullable(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export const CreateLeadInputSchema = LeadSchema.pick({ name: true, phone: true, source: true })
  .extend({ assignedTo: z.string().uuid().nullable().optional() });
export const UpdateLeadStageInputSchema = z.object({ stage: LeadStageSchema });

export const ConversationSchema = z.object({
  id: z.string().uuid(),
  organizationId: OrganizationIdSchema,
  leadId: z.string().uuid().nullable(),
  contactPhone: z.string().min(8).max(32),
  status: ConversationStatusSchema,
  assignedTo: z.string().uuid().nullable(),
  controlGeneration: z.number().int().nonnegative(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export const CreateConversationInputSchema = ConversationSchema.pick({ contactPhone: true, leadId: true })
  .extend({ channelId: z.string().uuid() })
  .extend({ assignedTo: z.string().uuid().nullable().optional() });

export const ApiListResponseSchema = <T extends z.ZodTypeAny>(item: T) => z.object({ data: z.array(item) });

export type ErrorEnvelope = z.infer<typeof ErrorEnvelopeSchema>;
export type HealthResponse = z.infer<typeof HealthResponseSchema>;
export type SessionRole = z.infer<typeof SessionRoleSchema>;
export type SessionClaims = z.infer<typeof SessionClaimsSchema>;
export type Lead = z.infer<typeof LeadSchema>;
export type CreateLeadInput = z.infer<typeof CreateLeadInputSchema>;
export type Conversation = z.infer<typeof ConversationSchema>;
export type CreateConversationInput = z.infer<typeof CreateConversationInputSchema>;
