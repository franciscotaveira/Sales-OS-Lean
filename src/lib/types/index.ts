export type LeadStage = 'NOVO' | 'CONTATADO' | 'QUALIFICADO' | 'AGENDADO' | 'FECHADO' | 'PERDIDO';
export type LeadOrigin = 'INSTAGRAM_AD' | 'INDICACAO' | 'ORGANICO' | 'SALAO_PARCEIRO' | 'WHATSAPP_ORGANICO';
export type ServiceType = 'EXPRESS' | 'PREMIUM' | 'LUXO' | 'NAO_DEFINIDO';
export type CallType = 'ENTRADA' | 'SAIDA';
export type CallStatus = 'CONCLUIDA' | 'PERDIDA' | 'OCUPADO' | 'NAO_ATENDIDA';
export type TemplateCategory = 'MARKETING' | 'UTILITY' | 'AUTHENTICATION';
export type TemplateStatus = 'DRAFT' | 'PENDING' | 'APPROVED' | 'REJECTED';
export type WebhookEventType = 
  | 'MESSAGE_RECEIVED'
  | 'MESSAGE_SENT'
  | 'MESSAGE_DELIVERED'
  | 'MESSAGE_READ'
  | 'TEMPLATE_SENT'
  | 'TEMPLATE_DELIVERED'
  | 'TEMPLATE_READ'
  | 'CALL_STARTED'
  | 'CALL_ENDED'
  | 'CALL_RECORDING_READY'
  | 'AGENT_HANDOFF'
  | 'LEAD_STAGE_CHANGED'
  | 'NPS_RECEIVED';
export type WebhookStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
export type AgentPersonaTom = 'PROFISSIONAL' | 'AMIGAVEL' | 'DIRETO' | 'CONSULTIVO' | 'CUSTOM';
export type HandoffCondicao = 'PALAVRA_CHAVE' | 'INTENCAO' | 'SCORE_BAIXO' | 'TOPICO_PROIBIDO';
export type HandoffAtribuirPara = 'VENDEDOR_ESPECIFICO' | 'EQUIPE' | 'FILA';

export interface Lead {
  id: string;
  nome: string;
  telefone: string;
  origem: LeadOrigin;
  etapa: LeadStage;
  servico: ServiceType;
  dataAgendamento?: string;
  valor?: number;
  ultimaInteracao: string;
  transcricaoLigacao?: string;
  analiseIA?: CallAnalysis;
  proximaAcao?: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  vendedorId?: string;
  vendedor?: User;
  calls?: Call[];
}

export interface User {
  id: string;
  name: string | null;
  email: string;
  image: string | null;
  role: string;
}

export interface Call {
  id: string;
  leadId: string;
  clienteNome: string;
  clienteTelefone: string;
  dataHora: string;
  duracao: number;
  tipo: CallType;
  status: CallStatus;
  recordingUrl?: string;
  transcricao?: string;
  analise?: CallAnalysis;
  vendedorId: string;
  vendedor?: User;
  createdAt: string;
}

export interface CallAnalysis {
  resumo: string;
  clienteInteressado: boolean;
  objecoes: ('preco' | 'tempo' | 'confianca' | 'outro')[];
  proximosPassos: ('agendar' | 'mandar_foto' | 'ligar_amanha' | 'perdeu')[];
  score: number;
  coachingDica: string;
  palavrasChave: string[];
  analyzedAt: string;
  transcricao?: string;
}

export interface Template {
  id: string;
  name: string;
  category: TemplateCategory;
  language: string;
  headerType?: 'TEXT' | 'IMAGE' | 'VIDEO' | 'DOCUMENT' | 'LOCATION';
  headerContent?: string;
  body: string;
  footer?: string;
  buttons?: TemplateButton[];
  variables: TemplateVariable[];
  status: TemplateStatus;
  rejectionReason?: string;
  lastUsedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TemplateButton {
  type: 'QUICK_REPLY' | 'URL' | 'PHONE' | 'CATALOG' | 'FLOW';
  text: string;
  url?: string;
  phoneNumber?: string;
  flowId?: string;
}

export interface TemplateVariable {
  index: number;
  label: string;
  type: 'TEXT' | 'NUMBER' | 'DATE' | 'CURRENCY' | 'PHONE';
  example: string;
  required: boolean;
}

export interface FAQItem {
  id: string;
  pergunta: string;
  resposta: string;
  tags: string[];
  prioridade: number;
  ativo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface HandoffRule {
  id: string;
  condicao: HandoffCondicao;
  valor: string;
  atribuirPara: HandoffAtribuirPara;
  vendedorId?: string;
  mensagemTransicao: string;
  tags: string[];
  prioridade: number;
  ativo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AgentConfig {
  id: string;
  nome: string;
  personaTom: AgentPersonaTom;
  customPrompt?: string;
  emojis: boolean;
  emojiFrequency: 'BAIXA' | 'MEDIA' | 'ALTA';
  saudacaoInicial: string;
  mensagemNaoEntendi: string;
  horarioInicio: string;
  horarioFim: string;
  diasSemana: number[];
  timezone: string;
  faqs: FAQItem[];
  handoffRules: HandoffRule[];
  createdAt: string;
  updatedAt: string;
}

export interface WebhookEvent {
  id: string;
  type: WebhookEventType;
  payload: Record<string, any>;
  meta: {
    phoneNumberId: string;
    wabaId: string;
    messageId?: string;
    callId?: string;
    leadId?: string;
  };
  leadId?: string;
  lead?: Lead;
  receivedAt: string;
  processedAt?: string;
  status: WebhookStatus;
  retryCount: number;
  error?: string;
}

export interface LeadFilters {
  etapa?: LeadStage;
  origem?: LeadOrigin;
  vendedorId?: string;
  dataInicio?: string;
  dataFim?: string;
  search?: string;
  tags?: string[];
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface CallFilters {
  vendedorId?: string;
  dataInicio?: string;
  dataFim?: string;
  status?: CallStatus;
  tipo?: CallType;
  scoreMin?: number;
  scoreMax?: number;
  temAnalise?: boolean;
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface DashboardStats {
  leadsHoje: number;
  agendadosHoje: number;
  fechadosMes: number;
  ticketMedio: number;
  funil: {
    stage: LeadStage;
    count: number;
    conversionRate: number;
  }[];
  leadsPorOrigem: { origem: LeadOrigin; count: number }[];
  receitaPorSemana: { semana: string; valor: number }[];
  atividadeRecente: WebhookEvent[];
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiError {
  message: string;
  code?: string;
  statusCode: number;
  details?: Record<string, any>;
}
