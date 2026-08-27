# Sales OS Lean - Lava-a-Vapor Eco

Sistema de vendas enxuto para negócios de lavagem a vapor ecológico mobile, construído com stack nativa Meta WhatsApp + No-Code.

## 🎯 Visão Geral

Substitui necessidade de plataformas caras (WeSales, Kommo, RD Station) por stack nativa Meta + automação No-Code.

**Stack**: Next.js 14 + TypeScript + Tailwind + shadcn/ui + Prisma + NextAuth

## 🚀 Funcionalidades

### Pipeline de Vendas (Kanban)
- Drag & drop entre etapas: Novo → Contatado → Qualificado → Agendado → Fechado/Perdido
- Cards com avatar, badges, valor, próxima ação, tags
- Modal de detalhes com abas: Detalhes, Conversa, Ligações, Análise IA, Anexos

### Inbox Compartilhado WhatsApp
- Múltiplos atendentes, um número
- Atribuição manual, etiquetas, respostas rápidas
- Templates WhatsApp com variáveis
- Status de entrega (enviado/entregue/lido)

### Meta Business Agent (IA)
- FAQ configurável com markdown
- Persona customizável (tom, emojis, saudação)
- Regras de handoff para humano
- Analytics de resolução

### Call Intelligence
- WhatsApp Calling API nativo
- Transcrição AssemblyAI (PT-BR)
- Análise LLM: resumo, score 0-10, objeções, coaching
- Player de áudio com waveform

### Templates WhatsApp
- CRUD completo com preview em tempo real
- Categorias: Utility, Marketing, Authentication
- Submissão para aprovação Meta
- Variáveis tipadas com validação

### Dashboard & Relatórios
- KPIs: Leads hoje, Agendados, Fechados, Ticket médio
- Funil de conversão visual
- Leads por origem
- Atividade recente em tempo real

## 🛠️ Instalação

```bash
# Clone e instale dependências
git clone <repo>
cd sales-os-lean
pnpm install

# Configure variáveis de ambiente
cp .env.example .env
# Edite .env com suas credenciais

# Configure banco de dados
pnpm db:push

# Inicie desenvolvimento
pnpm dev
```

## 📦 Variáveis de Ambiente

```env
# Meta WhatsApp Business API
META_APP_ID=
META_APP_SECRET=
META_PHONE_NUMBER_ID=
META_ACCESS_TOKEN=
META_WABA_ID=
META_WEBHOOK_VERIFY_TOKEN=

# NextAuth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=

# Notion (CRM backup)
NOTION_API_KEY=
NOTION_DATABASE_ID_LEADS=

# AssemblyAI (Transcrição)
ASSEMBLYAI_API_KEY=

# LLM (Análise de ligações)
OPENAI_API_KEY=
# ou
ANTHROPIC_API_KEY=

# Database
DATABASE_URL="postgresql://user:pass@localhost:5432/sales_os_lean"

# WebSocket (Real-time)
NEXT_PUBLIC_WS_URL=ws://localhost:3001
```

## 🏗️ Arquitetura

```
src/
├── app/                    # App Router (Next.js 14)
│   ├── (auth)/            # Login, registro
│   ├── (dashboard)/       # Área logada
│   │   ├── dashboard/     # Home com KPIs
│   │   ├── pipeline/      # Kanban
│   │   ├── calls/         # Ligações + IA
│   │   ├── inbox/         # Inbox WhatsApp
│   │   ├── settings/      # Configurações
│   │   └── reports/       # Relatórios
│   └── api/               # API Routes
├── components/
│   ├── ui/                # shadcn/ui components
│   ├── layout/            # Sidebar, Header, DashboardLayout
│   ├── pipeline/          # Kanban, LeadCard, LeadDetail, LeadForm
│   ├── calls/             # CallList, CallDetail, Analysis
│   ├── inbox/             # ConversationList, MessageThread
│   ├── dashboard/         # KPICards, Charts
│   └── ...
├── lib/
│   ├── api.ts             # Axios instance + interceptors
│   ├── auth.ts            # NextAuth config
│   ├── store/             # Zustand stores
│   ├── hooks/             # Custom hooks
│   ├── utils/             # Helpers, formatters
│   └── types/             # TypeScript types
└── prisma/
    └── schema.prisma      # Database schema
```

## 🔧 Scripts Disponíveis

```bash
pnpm dev          # Desenvolvimento
pnpm build        # Build produção
pnpm start        # Produção
pnpm lint         # ESLint
pnpm typecheck    # TypeScript check
pnpm test         # Vitest
pnpm test:e2e     # Playwright
pnpm db:push      # Push schema para DB
pnpm db:studio    # Prisma Studio
pnpm storybook    # Storybook
```

## 🔌 Integração Make/n8n

Os webhooks Meta chegam em `/api/webhooks/meta` e devem ser encaminhados para seu Make/n8n:

```
Webhook URL: https://seu-make.com/webhook/meta
Events: MESSAGE_RECEIVED, TEMPLATE_SENT, CALL_ENDED, AGENT_HANDOFF, LEAD_STAGE_CHANGED, NPS_RECEIVED
```

Cenários Make recomendados:
1. `Webhook → Notion` (cria/atualiza lead)
2. `Template enviado → Move stage` (Agendado)
3. `Schedule 09:00 → Lembrete 2h` (templates)
4. `Call ended → AssemblyAI → LLM → Notion` (análise)
5. `NPS ≤ 3 → Alerta + Task recuperação`

## 📱 Deploy

### Vercel (Recomendado)
```bash
vercel --prod
```
Configure variáveis de ambiente no painel Vercel.

### Docker
```bash
docker build -t sales-os-lean .
docker run -p 3000:3000 --env-file .env sales-os-lean
```

## 💰 Custos Estimados (Mensal)

| Item | Custo |
|------|-------|
| Meta Cloud API (1.000 conv grátis) | R$ 0 |
| WhatsApp Calling API | ~R$ 80 |
| AssemblyAI (50 ligações) | ~R$ 18 |
| LLM Analysis (GPT-4o-mini) | ~R$ 8 |
| Make (grátis 1k ops) | R$ 0 |
| Notion/Vercel | R$ 0 |
| **Total Operacional** | **~R$ 106** |
| + Click-to-WhatsApp Ads | Você controla |

## 🤝 Contribuindo

1. Fork o projeto
2. Crie branch: `git checkout -b feature/nova-funcionalidade`
3. Commit: `git commit -m 'feat: nova funcionalidade'`
4. Push: `git push origin feature/nova-funcionalidade`
5. Abra Pull Request

## 📄 Licença

MIT License - veja [LICENSE](LICENSE) para detalhes.

## 🙋 Suporte

- Documentação: `/docs` (em construção)
- Issues: GitHub Issues
- Email: suporte@salesoslean.com.br