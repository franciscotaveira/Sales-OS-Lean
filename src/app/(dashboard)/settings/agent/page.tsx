'use client';

import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/Tabs';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select';
import { Switch } from '@/components/ui/Switch';
import { Label } from '@/components/ui/Label';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { Plus, Save, Trash2, Edit2, Copy, Bot, Zap, MessageSquare, Users, Clock, Shield, X } from 'lucide-react';
import { useState } from 'react';
import type { FAQItem, HandoffRule, AgentConfig } from '@/lib/types';

const MOCK_FAQS: FAQItem[] = [
  { id: 'faq_1', pergunta: 'Quanto custa? / Qual o preço? / Valores', resposta: 'Temos 3 pacotes:\n🚗 **Express (R$ 80)**: Lavagem externa + aspiração + painel + vidros - 30 min\n🚗 **Premium (R$ 120)**: Express + hidratação couro + motor + pneus - 50 min  \n🚗 **Luxo (R$ 160)**: Premium + polimento farol + vitrificação pintura + ozônio - 80 min\n\nTodos eco-friendly: usamos 300ml água vs 300L lavagem convencional.', tags: ['Preço'], prioridade: 1, ativo: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'faq_2', pergunta: 'Onde fica? / Endereço / Horário', resposta: 'Atendemos dentro do Salão Beleza & Cia, Rua XV de Novembro, 1234 - Centro, Chapecó.\nSeg-Sex: 8h-19h | Sáb: 8h-16h | Dom: Fechado\nSeu carro fica pronto enquanto você faz unha, escova, sobrancelha... ⏰✨', tags: ['Local', 'Horário'], prioridade: 2, ativo: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'faq_3', pergunta: 'Como funciona? / O que é lavagem a vapor? / É ecológico?', resposta: 'Usamos vapor seco a 120°C - remove sujeira, bactérias, ácaros sem produtos químicos agressivos.\nEconomiza 99% água vs lavagem tradicional. Seguro para pintura, couro, eletrônicos.\nSeu carro entra sujo, sai higienizado e cheiroso. 🌿', tags: ['Funcionamento', 'Ecológico'], prioridade: 3, ativo: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'faq_4', pergunta: 'Como agendo? / Quero marcar / Tem horário?', resposta: 'Me diz: (1) Dia preferido, (2) Horário, (3) Qual pacote (Express/Premium/Luxo).\nConfirmo na hora e mando lembrete 2h antes! 📅', tags: ['Agendamento'], prioridade: 4, ativo: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'faq_5', pergunta: 'Como pago? / Aceita cartão? / Pix?', resposta: 'Pix (chave: lava@pix.com), cartão débito/crédito, dinheiro. Pagamento no local após serviço.', tags: ['Pagamento'], prioridade: 5, ativo: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'faq_6', pergunta: 'Preciso cancelar / Mudar horário', resposta: 'Sem problema! Avisa com 2h antecedência. Remarcamos sem custo. 😊', tags: ['Cancelamento'], prioridade: 6, ativo: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'faq_7', pergunta: 'Tem desconto se indicar? / Programa indicação', resposta: 'Sim! Indique amiga → vocês duas ganham 10% na próxima lavagem. 🎁', tags: ['Indicação'], prioridade: 7, ativo: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'faq_8', pergunta: 'Risca a pintura? / Estraga o carro?', resposta: 'Não! Vapor é seguro para pintura, verniz, couro, plásticos, eletrônicos. Usamos panos microfibra limpos a cada carro.', tags: ['Dúvidas', 'Segurança'], prioridade: 8, ativo: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
];

const MOCK_HANDOFF_RULES: HandoffRule[] = [
  { id: 'hr_1', condicao: 'PALAVRA_CHAVE', valor: 'reclamação,problema,insatisfeito,ruim,péssimo', atribuirPara: 'VENDEDOR_ESPECIFICO', vendedorId: 'user_1', mensagemTransicao: 'Entendo sua frustração. Vou chamar a Ana para resolver isso pessoalmente. 🙏', tags: ['Urgente', 'Reclamação'], prioridade: 1, ativo: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'hr_2', condicao: 'SCORE_BAIXO', valor: '0.3', atribuirPara: 'FILA', mensagemTransicao: 'Não consegui entender bem. Vou transferir para um atendente humano te ajudar melhor. 😊', tags: ['Baixa Confiança'], prioridade: 2, ativo: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'hr_3', condicao: 'TOPICO_PROIBIDO', valor: 'política,religião,ofensas,spam', atribuirPara: 'EQUIPE', mensagemTransicao: 'Esse assunto foge do meu escopo. Nossa equipe vai te atender. 🙏', tags: ['Fora de Escopo'], prioridade: 3, ativo: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
];

const DEFAULT_AGENT_CONFIG: AgentConfig = {
  id: 'agent_1',
  nome: 'EcoBot',
  personaTom: 'AMIGAVEL',
  customPrompt: '',
  emojis: true,
  emojiFrequency: 'MEDIA',
  saudacaoInicial: 'Oi! 👋 Sou o EcoBot do Lava-a-Vapor Eco. Como posso te ajudar hoje?',
  mensagemNaoEntendi: 'Desculpe, não entendi. Pode reformular ou me dizer em que posso ajudar?',
  horarioInicio: '08:00',
  horarioFim: '19:00',
  diasSemana: [1, 2, 3, 4, 5],
  timezone: 'America/Sao_Paulo',
  faqs: MOCK_FAQS,
  handoffRules: MOCK_HANDOFF_RULES,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

export default function AgentSettingsPage() {
  const [activeTab, setActiveTab] = useState<'persona' | 'knowledge' | 'handoff' | 'analytics'>('persona');
  const [agentConfig, setAgentConfig] = useState(DEFAULT_AGENT_CONFIG);
  const [faqs, setFaqs] = useState(MOCK_FAQS);
  const [handoffRules, setHandoffRules] = useState(MOCK_HANDOFF_RULES);
  const [editingFaq, setEditingFaq] = useState<FAQItem | null>(null);
  const [editingRule, setEditingRule] = useState<HandoffRule | null>(null);
  const [showFaqForm, setShowFaqForm] = useState(false);
  const [showRuleForm, setShowRuleForm] = useState(false);
  
  const updateConfig = (updates: Partial<AgentConfig>) => {
    setAgentConfig(prev => ({ ...prev, ...updates, updatedAt: new Date().toISOString() }));
  };
  
  const handleFaqSubmit = (faq: FAQItem) => {
    if (editingFaq) {
      setFaqs(prev => prev.map(f => f.id === editingFaq.id ? { ...faq, updatedAt: new Date().toISOString() } : f));
    } else {
      setFaqs(prev => [{ ...faq, id: `faq_${Date.now()}`, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }, ...prev]);
    }
    setEditingFaq(null);
    setShowFaqForm(false);
  };
  
  const handleRuleSubmit = (rule: HandoffRule) => {
    if (editingRule) {
      setHandoffRules(prev => prev.map(r => r.id === editingRule.id ? { ...rule, updatedAt: new Date().toISOString() } : r));
    } else {
      setHandoffRules(prev => [{ ...rule, id: `hr_${Date.now()}`, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }, ...prev]);
    }
    setEditingRule(null);
    setShowRuleForm(false);
  };
  
  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-5xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50">IA Agent - Meta Business Agent</h1>
            <p className="text-slate-500 mt-1">Configure o agente de IA que atende, qualifica e agenda no WhatsApp</p>
          </div>
          <div className="flex items-center gap-3">
            <Label className="flex items-center gap-2 cursor-pointer">
              <Switch checked={agentConfig.emojis} onCheckedChange={(c) => updateConfig({ emojis: c })} />
              <span className="text-sm">Usar emojis</span>
            </Label>
            <Button variant="brand" onClick={() => alert('Configurações salvas!')}>
              <Save className="h-4 w-4 mr-2" />Salvar Tudo
            </Button>
          </div>
        </div>
        
        {/* Status Card */}
        <Card className="bg-brand-50 dark:bg-brand-900/20 border-brand-200 dark:border-brand-800">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-brand-600 rounded-xl">
                  <Bot className="h-6 w-6 text-white" />
                </div>
                <div>
                  <p className="font-semibold text-brand-900 dark:text-brand-100">{agentConfig.nome}</p>
                  <p className="text-sm text-brand-700 dark:text-brand-300">
                    Status: <span className="font-medium">Ativo</span> • Tom: {agentConfig.personaTom} • Emojis: {agentConfig.emojis ? 'Sim' : 'Não'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="success" className="text-sm">Online</Badge>
                <Button variant="outline" size="sm"><MessageSquare className="h-4 w-4 mr-2" />Testar Agent</Button>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as typeof activeTab)} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="persona"><Bot className="h-4 w-4 mr-2" />Persona</TabsTrigger>
            <TabsTrigger value="knowledge"><MessageSquare className="h-4 w-4 mr-2" />Knowledge Base</TabsTrigger>
            <TabsTrigger value="handoff"><Users className="h-4 w-4 mr-2" />Handoff Rules</TabsTrigger>
            <TabsTrigger value="analytics"><Zap className="h-4 w-4 mr-2" />Analytics</TabsTrigger>
          </TabsList>
          
          {/* Persona Tab */}
          <TabsContent value="persona" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Configuração da Persona</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Nome do Agent"
                    value={agentConfig.nome}
                    onChange={(e) => updateConfig({ nome: e.target.value })}
                    placeholder="EcoBot"
                  />
                  <Select
                    value={agentConfig.personaTom}
                    onValueChange={(v) => updateConfig({ personaTom: v as any })}
                  >
                    <SelectTrigger><SelectValue placeholder="Tom de voz" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="AMIGAVEL">Amigável 😊</SelectItem>
                      <SelectItem value="PROFISSIONAL">Profissional 👔</SelectItem>
                      <SelectItem value="DIRETO">Direto ⚡</SelectItem>
                      <SelectItem value="CONSULTIVO">Consultivo 🎯</SelectItem>
                      <SelectItem value="CUSTOM">Customizado ✏️</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                {agentConfig.personaTom === 'CUSTOM' && (
                  <Textarea
                    label="Prompt Personalizado"
                    value={agentConfig.customPrompt || ''}
                    onChange={(e) => updateConfig({ customPrompt: e.target.value })}
                    placeholder="Instruções customizadas para o agent..."
                    rows={4}
                  />
                )}
                
                <div className="grid gap-4 sm:grid-cols-3">
                  <Label className="flex items-center gap-2 cursor-pointer">
                    <Switch checked={agentConfig.emojis} onCheckedChange={(c) => updateConfig({ emojis: c })} />
                    <span>Usar emojis nas respostas</span>
                  </Label>
                  <Select
                    value={agentConfig.emojiFrequency}
                    onValueChange={(v) => updateConfig({ emojiFrequency: v as any })}
                  >
                    <SelectTrigger><SelectValue placeholder="Frequência emojis" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="BAIXA">Baixa (1 por msg)</SelectItem>
                      <SelectItem value="MEDIA">Média (2-3 por msg)</SelectItem>
                      <SelectItem value="ALTA">Alta (vários por msg)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <Textarea
                  label="Saudação Inicial"
                  value={agentConfig.saudacaoInicial}
                  onChange={(e) => updateConfig({ saudacaoInicial: e.target.value })}
                  placeholder="Mensagem de boas-vindas..."
                  rows={2}
                />
                
                <Textarea
                  label="Mensagem 'Não Entendi'"
                  value={agentConfig.mensagemNaoEntendi}
                  onChange={(e) => updateConfig({ mensagemNaoEntendi: e.target.value })}
                  placeholder="Resposta quando não entender..."
                  rows={2}
                />
                
                <div className="border-t border-border pt-6">
                  <h4 className="font-medium mb-4">Horário de Atendimento Humano</h4>
                  <div className="grid gap-4 sm:grid-cols-4">
                    <Input
                      label="Início"
                      type="time"
                      value={agentConfig.horarioInicio}
                      onChange={(e) => updateConfig({ horarioInicio: e.target.value })}
                    />
                    <Input
                      label="Fim"
                      type="time"
                      value={agentConfig.horarioFim}
                      onChange={(e) => updateConfig({ horarioFim: e.target.value })}
                    />
                    <div className="flex items-end gap-2">
                      <Label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" checked={agentConfig.diasSemana.includes(1)} onChange={(e) => updateConfig({ diasSemana: e.target.checked ? [...agentConfig.diasSemana, 1] : agentConfig.diasSemana.filter(d => d !== 1) })} /> Seg
                      </Label>
                      <Label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" checked={agentConfig.diasSemana.includes(2)} onChange={(e) => updateConfig({ diasSemana: e.target.checked ? [...agentConfig.diasSemana, 2] : agentConfig.diasSemana.filter(d => d !== 2) })} /> Ter
                      </Label>
                      <Label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" checked={agentConfig.diasSemana.includes(3)} onChange={(e) => updateConfig({ diasSemana: e.target.checked ? [...agentConfig.diasSemana, 3] : agentConfig.diasSemana.filter(d => d !== 3) })} /> Qua
                      </Label>
                      <Label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" checked={agentConfig.diasSemana.includes(4)} onChange={(e) => updateConfig({ diasSemana: e.target.checked ? [...agentConfig.diasSemana, 4] : agentConfig.diasSemana.filter(d => d !== 4) })} /> Qui
                      </Label>
                      <Label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" checked={agentConfig.diasSemana.includes(5)} onChange={(e) => updateConfig({ diasSemana: e.target.checked ? [...agentConfig.diasSemana, 5] : agentConfig.diasSemana.filter(d => d !== 5) })} /> Sex
                      </Label>
                      <Label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" checked={agentConfig.diasSemana.includes(6)} onChange={(e) => updateConfig({ diasSemana: e.target.checked ? [...agentConfig.diasSemana, 6] : agentConfig.diasSemana.filter(d => d !== 6) })} /> Sáb
                      </Label>
                      <Label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" checked={agentConfig.diasSemana.includes(0)} onChange={(e) => updateConfig({ diasSemana: e.target.checked ? [...agentConfig.diasSemana, 0] : agentConfig.diasSemana.filter(d => d !== 0) })} /> Dom
                      </Label>
                    </div>
                    <Input
                      label="Timezone"
                      value={agentConfig.timezone}
                      onChange={(e) => updateConfig({ timezone: e.target.value })}
                      placeholder="America/Sao_Paulo"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          {/* Knowledge Base Tab */}
          <TabsContent value="knowledge" className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Perguntas Frequentes (FAQ)</h3>
              <Button onClick={() => { setEditingFaq(null); setShowFaqForm(true); }}>
                <Plus className="h-4 w-4 mr-2" />Adicionar FAQ
              </Button>
            </div>
            
            <Card>
              <CardContent className="pt-0">
                <div className="space-y-3">
                  {faqs.map((faq) => (
                    <div key={faq.id} className="border-b border-border last:border-0">
                      <div className="p-4 flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium text-slate-900 dark:text-slate-50">{faq.pergunta}</span>
                            <Badge variant={faq.ativo ? 'success' : 'secondary'} size="sm">{faq.ativo ? 'Ativo' : 'Inativo'}</Badge>
                            {faq.tags.map(t => <Badge key={t} variant="secondary" size="sm" className="ml-1">{t}</Badge>)}
                          </div>
                          <p className="text-sm text-slate-500 line-clamp-2 whitespace-pre-wrap">{faq.resposta}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button variant="ghost" size="icon" onClick={() => { setEditingFaq(faq); setShowFaqForm(true); }}><Edit2 className="h-4 w-4" /></Button>
                          <Button variant="ghost" size="icon" className="text-rose-600" onClick={() => setFaqs(prev => prev.filter(f => f.id !== faq.id))}><Trash2 className="h-4 w-4" /></Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            
            {/* FAQ Form Modal */}
            {showFaqForm && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
                <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle>{editingFaq ? 'Editar FAQ' : 'Nova FAQ'}</CardTitle>
                    <Button variant="ghost" size="icon" onClick={() => { setShowFaqForm(false); setEditingFaq(null);}}><X className="h-5 w-5" /></Button>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Textarea
                      label="Pergunta (uma por linha para variações)"
                      value={editingFaq?.pergunta || ''}
                      onChange={(e) => setEditingFaq(prev => prev ? { ...prev, pergunta: e.target.value } : null)}
                      rows={3}
                      placeholder="Ex: Quanto custa? / Qual o preço? / Valores"
                    />
                    <Textarea
                      label="Resposta (suporta markdown)"
                      value={editingFaq?.resposta || ''}
                      onChange={(e) => setEditingFaq(prev => prev ? { ...prev, resposta: e.target.value } : null)}
                      rows={6}
                      placeholder="Resposta completa..."
                    />
                    <Input
                      label="Tags (separadas por vírgula)"
                      value={editingFaq?.tags.join(', ') || ''}
                      onChange={(e) => setEditingFaq(prev => prev ? { ...prev, tags: e.target.value.split(',').map(t => t.trim()).filter(Boolean) } : null)}
                      placeholder="Preço, Agendamento, Local"
                    />
                    <div className="flex items-center gap-4">
                      <Label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" checked={editingFaq?.ativo || true} onChange={(e) => setEditingFaq(prev => prev ? { ...prev, ativo: e.target.checked } : null)} />
                        <span>Ativo</span>
                      </Label>
                    </div>
                    <div className="flex justify-end gap-2 pt-4">
                      <Button variant="outline" onClick={() => { setShowFaqForm(false); setEditingFaq(null); }}>Cancelar</Button>
                      <Button onClick={() => { if (editingFaq) handleFaqSubmit(editingFaq); }}>Salvar</Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </TabsContent>
          
          {/* Handoff Rules Tab */}
          <TabsContent value="handoff" className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Regras de Transferência para Humano</h3>
              <Button onClick={() => { setEditingRule(null); setShowRuleForm(true); }}>
                <Plus className="h-4 w-4 mr-2" />Nova Regra
              </Button>
            </div>
            
            <Card>
              <CardContent className="pt-0">
                <div className="space-y-3">
                  {handoffRules.map((rule) => (
                    <div key={rule.id} className="border-b border-border last:border-0 p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge variant={
                              rule.condicao === 'PALAVRA_CHAVE' ? 'default' :
                              rule.condicao === 'SCORE_BAIXO' ? 'warning' :
                              rule.condicao === 'TOPICO_PROIBIDO' ? 'destructive' : 'info'
                            }>{rule.condicao}</Badge>
                            <Badge variant={rule.ativo ? 'success' : 'secondary'} size="sm">{rule.ativo ? 'Ativo' : 'Inativo'}</Badge>
                          </div>
                          <p className="text-sm text-slate-600 dark:text-slate-400">
                            <strong>Gatilho:</strong> {rule.valor}<br />
                            <strong>Ação:</strong> {rule.atribuirPara} {rule.vendedorId ? `→ ${rule.vendedorId}` : ''}<br />
                            <strong>Mensagem:</strong> "{rule.mensagemTransicao}"
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button variant="ghost" size="icon" onClick={() => { setEditingRule(rule); setShowRuleForm(true); }}><Edit2 className="h-4 w-4" /></Button>
                          <Button variant="ghost" size="icon" className="text-rose-600" onClick={() => setHandoffRules(prev => prev.filter(r => r.id !== rule.id))}><Trash2 className="h-4 w-4" /></Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            
            {/* Rule Form Modal */}
            {showRuleForm && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
                <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle>{editingRule ? 'Editar Regra' : 'Nova Regra de Handoff'}</CardTitle>
                    <Button variant="ghost" size="icon" onClick={() => { setShowRuleForm(false); setEditingRule(null);}}><X className="h-5 w-5" /></Button>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Select
                      value={editingRule?.condicao || 'PALAVRA_CHAVE'}
                      onValueChange={(v) => setEditingRule(prev => prev ? { ...prev, condicao: v as any } : null)}
                    >
                      <SelectTrigger><SelectValue placeholder="Condição" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="PALAVRA_CHAVE">Palavra-chave</SelectItem>
                        <SelectItem value="INTENCAO">Intenção</SelectItem>
                        <SelectItem value="SCORE_BAIXO">Score de Confiança Baixo</SelectItem>
                        <SelectItem value="TOPICO_PROIBIDO">Tópico Proibido</SelectItem>
                      </SelectContent>
                    </Select>
                    <Input
                      label="Valor do Gatilho"
                      value={editingRule?.valor || ''}
                      onChange={(e) => setEditingRule(prev => prev ? { ...prev, valor: e.target.value } : null)}
                      placeholder="Ex: reclamação,problema ou 0.3"
                    />
                    <Select
                      value={editingRule?.atribuirPara || 'FILA'}
                      onValueChange={(v) => setEditingRule(prev => prev ? { ...prev, atribuirPara: v as any } : null)}
                    >
                      <SelectTrigger><SelectValue placeholder="Atribuir para" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="VENDEDOR_ESPECIFICO">Vendedor Específico</SelectItem>
                        <SelectItem value="EQUIPE">Equipe (Round Robin)</SelectItem>
                        <SelectItem value="FILA">Fila Geral</SelectItem>
                      </SelectContent>
                    </Select>
                    <Textarea
                      label="Mensagem de Transição"
                      value={editingRule?.mensagemTransicao || ''}
                      onChange={(e) => setEditingRule(prev => prev ? { ...prev, mensagemTransicao: e.target.value } : null)}
                      rows={2}
                      placeholder="Mensagem enviada ao cliente antes de transferir..."
                    />
                    <Input
                      label="Tags (separadas por vírgula)"
                      value={editingRule?.tags.join(', ') || ''}
                      onChange={(e) => setEditingRule(prev => prev ? { ...prev, tags: e.target.value.split(',').map(t => t.trim()).filter(Boolean) } : null)}
                    />
                    <div className="flex items-center gap-4">
                      <Label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" checked={editingRule?.ativo || true} onChange={(e) => setEditingRule(prev => prev ? { ...prev, ativo: e.target.checked } : null)} />
                        <span>Ativo</span>
                      </Label>
                    </div>
                    <div className="flex justify-end gap-2 pt-4">
                      <Button variant="outline" onClick={() => { setShowRuleForm(false); setEditingRule(null); }}>Cancelar</Button>
                      <Button onClick={() => { if (editingRule) handleRuleSubmit(editingRule); }}>Salvar</Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </TabsContent>
          
          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card padding="md"><p className="text-sm text-slate-500">Conversas Totais</p><p className="text-3xl font-bold">1.234</p><p className="text-xs text-emerald-600">+12% vs semana</p></Card>
              <Card padding="md"><p className="text-sm text-slate-500">Resolvidas pelo Agent</p><p className="text-3xl font-bold text-brand-600">87%</p><p className="text-xs text-emerald-600">Meta: &gt;80%</p></Card>
              <Card padding="md"><p className="text-sm text-slate-500">Taxa de Handoff</p><p className="text-3xl font-bold text-amber-600">13%</p><p className="text-xs text-rose-600">Meta: &lt;15%</p></Card>
              <Card padding="md"><p className="text-sm text-slate-500">Satisfação (👍/👎)</p><p className="text-3xl font-bold text-emerald-600">4.7/5</p><p className="text-xs text-emerald-600">128 avaliações</p></Card>
            </div>
            
            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader><CardTitle>Top Perguntas Não Respondidas</CardTitle></CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {['Como faço delivery?', 'Vocês fazem motor?', 'Tem desconto para frota?', 'Atende domingo?', 'Parcelam no cartão?'].map((q, i) => (
                      <div key={i} className="flex items-center justify-between p-2 bg-slate-50 dark:bg-slate-800/50 rounded">
                        <span className="text-sm">{q}</span>
                        <Badge variant="secondary" size="sm">{Math.floor(Math.random() * 20) + 5}x</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader><CardTitle>Distribuição por Hora</CardTitle></CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {Array.from({ length: 12 }, (_, i) => i + 8).map(h => (
                      <div key={h} className="flex items-center gap-3">
                        <span className="w-16 text-sm font-medium">{h}h</span>
                        <div className="flex-1 h-4 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                          <div className="h-full bg-brand-600 rounded-full" style={{ width: `${Math.random() * 100}%` }} />
                        </div>
                        <span className="w-12 text-sm text-right text-slate-500">{Math.floor(Math.random() * 50)}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
