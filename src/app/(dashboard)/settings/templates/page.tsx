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
import { formatCurrency, cn } from '@/lib/utils/helpers';
import { Plus, Save, Edit2, Trash2, Eye, Download, Upload, Copy, Check, X } from 'lucide-react';
import { useState } from 'react';
import type { Template, TemplateCategory, TemplateStatus, TemplateVariable, TemplateButton } from '@/lib/types';

const MOCK_TEMPLATES: Template[] = [
  {
    id: 'tpl_1',
    name: 'agendamento_confirmado',
    category: 'UTILITY',
    language: 'pt_BR',
    headerType: 'TEXT',
    headerContent: '✅ Agendamento Confirmado',
    body: 'Olá {{1}}! Seu lava-a-vapor {{2}} está agendado para {{3}} às {{4}}.\nEndereço: Salão Beleza & Cia, Rua XV de Novembro, 1234 - Centro, Chapecó.\nValor: R$ {{5}} (pagamento no local via Pix/cartão).\nQualquer mudança, responda esta mensagem.',
    footer: 'Lava-a-Vapor Eco • WhatsApp Business',
    buttons: [],
    variables: [
      { index: 1, label: 'Nome do cliente', type: 'TEXT', example: 'Maria', required: true },
      { index: 2, label: 'Serviço', type: 'TEXT', example: 'Premium', required: true },
      { index: 3, label: 'Data', type: 'DATE', example: '15/09/2026', required: true },
      { index: 4, label: 'Hora', type: 'TEXT', example: '14:30', required: true },
      { index: 5, label: 'Valor', type: 'CURRENCY', example: '120,00', required: true },
    ],
    status: 'APPROVED',
    lastUsedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'tpl_2',
    name: 'lembrete_2h',
    category: 'UTILITY',
    language: 'pt_BR',
    headerType: 'TEXT',
    headerContent: '⏰ Lembrete: Seu agendamento em 2h',
    body: 'Oi {{1}}! Passando para lembrar: seu {{2}} é hoje às {{3}} no Salão Beleza & Cia.\nEstaremos lá te esperando! 🚗✨',
    footer: 'Responda "CANCELAR" se precisar reagendar.',
    buttons: [],
    variables: [
      { index: 1, label: 'Nome do cliente', type: 'TEXT', example: 'Maria', required: true },
      { index: 2, label: 'Serviço', type: 'TEXT', example: 'Premium', required: true },
      { index: 3, label: 'Hora', type: 'TEXT', example: '14:30', required: true },
    ],
    status: 'APPROVED',
    lastUsedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'tpl_3',
    name: 'carro_pronto',
    category: 'UTILITY',
    language: 'pt_BR',
    headerType: 'TEXT',
    headerContent: '🎉 Seu carro está pronto!',
    body: '{{1}}, seu {{2}} foi finalizado.\nFicou show! ✨ Valor: R$ {{3}}.\nPagamento: Pix para chave@pix.com ou cartão no local.\nAgradecemos a confiança! 🙏',
    footer: 'Indique uma amiga e ganhe 10% na próxima.',
    buttons: [],
    variables: [
      { index: 1, label: 'Nome do cliente', type: 'TEXT', example: 'Maria', required: true },
      { index: 2, label: 'Serviço', type: 'TEXT', example: 'Premium', required: true },
      { index: 3, label: 'Valor', type: 'CURRENCY', example: '120,00', required: true },
    ],
    status: 'APPROVED',
    lastUsedAt: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'tpl_4',
    name: 'pos_venda_nps',
    category: 'UTILITY',
    language: 'pt_BR',
    headerType: 'TEXT',
    headerContent: '📋 Sua opinião importa',
    body: 'Oi {{1}}! Tudo bem?\nComo foi sua experiência com nosso {{2}}?\nResponda com nota de 0 a 10 (sendo 10 = indicaria com certeza).\nSe quiser, manda um comentário também. 😊',
    footer: 'Lava-a-Vapor Eco • Nos ajude a melhorar',
    buttons: [],
    variables: [
      { index: 1, label: 'Nome do cliente', type: 'TEXT', example: 'Maria', required: true },
      { index: 2, label: 'Serviço', type: 'TEXT', example: 'Premium', required: true },
    ],
    status: 'APPROVED',
    lastUsedAt: new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'tpl_5',
    name: 'promocao_black_friday',
    category: 'MARKETING',
    language: 'pt_BR',
    headerType: 'TEXT',
    headerContent: '🖤 Black Friday no Lava-a-Vapor!',
    body: 'Oi {{1}}! Preparando o carro pro fim de ano?\n🎁 20% OFF em TODOS os pacotes até domingo!\nExpress: R$ 64 | Premium: R$ 96 | Luxo: R$ 128\nAgende agora: [link]\nVagas limitadas!',
    footer: 'Lava-a-Vapor Eco • Válido até 30/11',
    buttons: [
      { type: 'URL', text: 'Agendar com Desconto', url: 'https://wa.me/5549999999999' },
    ],
    variables: [
      { index: 1, label: 'Nome do cliente', type: 'TEXT', example: 'Maria', required: true },
    ],
    status: 'PENDING',
    rejectionReason: undefined,
    lastUsedAt: undefined,
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

const CATEGORY_BADGES: Record<TemplateCategory, { variant: 'default' | 'success' | 'warning' | 'info' | 'brand'; label: string }> = {
  MARKETING: { variant: 'default', label: 'Marketing' },
  UTILITY: { variant: 'success', label: 'Utility' },
  AUTHENTICATION: { variant: 'info', label: 'Auth' },
};

const STATUS_BADGES: Record<TemplateStatus, { variant: 'default' | 'success' | 'warning' | 'destructive' | 'secondary'; label: string }> = {
  DRAFT: { variant: 'secondary', label: 'Rascunho' },
  PENDING: { variant: 'warning', label: 'Pendente' },
  APPROVED: { variant: 'success', label: 'Aprovado' },
  REJECTED: { variant: 'destructive', label: 'Rejeitado' },
};

export default function TemplatesPage() {
  const [templates, setTemplates] = useState(MOCK_TEMPLATES);
  const [activeTab, setActiveTab] = useState<'list' | 'create' | 'edit'>('list');
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
  const [formData, setFormData] = useState<Partial<Template>>({
    name: '',
    category: 'UTILITY',
    language: 'pt_BR',
    headerType: 'TEXT',
    headerContent: '',
    body: '',
    footer: '',
    buttons: [],
    variables: [{ index: 1, label: '', type: 'TEXT', example: '', required: true }],
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  const resetForm = () => {
    setFormData({
      name: '',
      category: 'UTILITY',
      language: 'pt_BR',
      headerType: 'TEXT',
      headerContent: '',
      body: '',
      footer: '',
      buttons: [],
      variables: [{ index: 1, label: '', type: 'TEXT', example: '', required: true }],
    });
    setErrors({});
    setEditingTemplate(null);
    setActiveTab('list');
  };
  
  const handleEdit = (template: Template) => {
    setEditingTemplate(template);
    setFormData({ ...template });
    setActiveTab('edit');
  };
  
  const handleNew = () => {
    resetForm();
    setActiveTab('create');
  };
  
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.name?.trim()) newErrors.name = 'Nome é obrigatório';
    if (!formData.body?.trim()) newErrors.body = 'Corpo da mensagem é obrigatório';
    if (formData.variables?.some(v => !v.label?.trim())) {
      newErrors.variables = 'Todas as variáveis precisam de label';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const handleSubmit = () => {
    if (!validateForm()) return;
    
    const newTemplate: Template = {
      id: editingTemplate?.id || `tpl_${Date.now()}`,
      name: formData.name!,
      category: formData.category as TemplateCategory,
      language: formData.language!,
      headerType: formData.headerType,
      headerContent: formData.headerContent,
      body: formData.body!,
      footer: formData.footer,
      buttons: formData.buttons || [],
      variables: formData.variables!,
      status: 'DRAFT',
      createdAt: editingTemplate?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    if (editingTemplate) {
      setTemplates(prev => prev.map(t => t.id === editingTemplate.id ? newTemplate : t));
    } else {
      setTemplates(prev => [newTemplate, ...prev]);
    }
    
    resetForm();
  };
  
  const handleDelete = (id: string) => {
    if (confirm('Excluir este template?')) {
      setTemplates(prev => prev.filter(t => t.id !== id));
    }
  };
  
  const handleDuplicate = (template: Template) => {
    const duplicated: Template = {
      ...template,
      id: `tpl_${Date.now()}`,
      name: `${template.name}_copy`,
      status: 'DRAFT',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      lastUsedAt: undefined,
    };
    setTemplates(prev => [duplicated, ...prev]);
  };
  
  const handleTest = (template: Template) => {
    alert(`Teste de envio para ${template.name}\n\nVariáveis: ${template.variables.map(v => `${v.label} ({{${v.index}}})`).join(', ')}`);
  };
  
  const handleSubmitToMeta = (template: Template) => {
    setTemplates(prev => prev.map(t => 
      t.id === template.id ? { ...t, status: 'PENDING' as TemplateStatus, updatedAt: new Date().toISOString() } : t
    ));
    // In real app, this would call the Meta API
    setTimeout(() => {
      // Simulate approval after 2 seconds
      setTemplates(prev => prev.map(t => 
        t.id === template.id ? { ...t, status: 'APPROVED' as TemplateStatus, updatedAt: new Date().toISOString() } : t
      ));
    }, 2000);
  };
  
  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50">Templates WhatsApp</h1>
            <p className="text-slate-500 mt-1">Gerencie templates aprovados pelo Meta para envio proativo</p>
          </div>
          <Button onClick={handleNew}><Plus className="h-4 w-4 mr-2" />Novo Template</Button>
        </div>
        
        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as typeof activeTab)} className="w-full">
          <TabsList>
            <TabsTrigger value="list">Lista ({templates.length})</TabsTrigger>
            {activeTab !== 'list' && <TabsTrigger value="list" onClick={resetForm}>Voltar</TabsTrigger>}
          </TabsList>
          
          {/* List Tab */}
          <TabsContent value="list" className="space-y-4">
            <div className="grid gap-4">
              {templates.map((template) => {
                const catConfig = CATEGORY_BADGES[template.category];
                const statusConfig = STATUS_BADGES[template.status];
                return (
                  <Card key={template.id} className="hover:shadow-card-hover transition-shadow">
                    <CardHeader className="flex flex-row items-start justify-between pb-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-mono text-sm font-medium text-slate-900 dark:text-slate-50">{template.name}</span>
                          <Badge variant={catConfig.variant}>{catConfig.label}</Badge>
                          <Badge variant={statusConfig.variant}>{statusConfig.label}</Badge>
                        </div>
                        <p className="text-sm text-slate-500 line-clamp-2">{template.body}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button variant="ghost" size="icon" onClick={() => handleTest(template)} title="Testar"><Eye className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDuplicate(template)} title="Duplicar"><Copy className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => handleEdit(template)} title="Editar"><Edit2 className="h-4 w-4" /></Button>
                        {template.status === 'DRAFT' && (
                          <Button variant="ghost" size="icon" onClick={() => handleSubmitToMeta(template)} title="Submeter aprovação"><Upload className="h-4 w-4" /></Button>
                        )}
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(template.id)} title="Excluir" className="text-rose-600 hover:text-rose-600"><Trash2 className="h-4 w-4" /></Button>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-0 space-y-3">
                      <div className="flex flex-wrap gap-2">
                        {template.variables.map((v) => (
                          <Badge key={v.index} variant="secondary" size="sm" className="gap-1">
                            {`{{${v.index}}}`} {v.label}
                            {v.required && <span className="text-rose-500">*</span>}
                          </Badge>
                        ))}
                      </div>
                      <div className="flex items-center justify-between text-xs text-slate-500 border-t border-border pt-3">
                        <span>Último uso: {template.lastUsedAt ? formatRelativeTime(template.lastUsedAt) : 'Nunca'}</span>
                        <span>Criado: {formatDate(template.createdAt)}</span>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
              {templates.length === 0 && (
                <Card className="text-center py-12">
                  <p className="text-slate-500 mb-4">Nenhum template criado</p>
                  <Button onClick={handleNew}><Plus className="h-4 w-4 mr-2" />Criar primeiro template</Button>
                </Card>
              )}
            </div>
          </TabsContent>
          
          {/* Create/Edit Tab */}
          <TabsContent value="create" className="space-y-6">
            <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
              <Card>
                <CardHeader>
                  <CardTitle>{editingTemplate ? 'Editar Template' : 'Novo Template'}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      label="Nome do Template *"
                      value={formData.name || ''}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="ex: agendamento_confirmado"
                      error={errors.name}
                    />
                    <Select
                      value={formData.category || 'UTILITY'}
                      onValueChange={(v) => setFormData(prev => ({ ...prev, category: v as TemplateCategory }))}
                    >
                      <SelectTrigger><SelectValue placeholder="Categoria" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="UTILITY">Utility (Transacional)</SelectItem>
                        <SelectItem value="MARKETING">Marketing (Promocional)</SelectItem>
                        <SelectItem value="AUTHENTICATION">Authentication (Código/OTP)</SelectItem>
                      </SelectContent>
                    </Select>
                    <Input
                      label="Idioma"
                      value={formData.language || 'pt_BR'}
                      onChange={(e) => setFormData(prev => ({ ...prev, language: e.target.value }))}
                      placeholder="pt_BR"
                    />
                    <Select
                      value={formData.headerType || 'TEXT'}
                      onValueChange={(v) => setFormData(prev => ({ ...prev, headerType: v as NonNullable<Template['headerType']> }))}
                    >
                      <SelectTrigger><SelectValue placeholder="Tipo de Cabeçalho" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="TEXT">Texto</SelectItem>
                        <SelectItem value="IMAGE">Imagem</SelectItem>
                        <SelectItem value="VIDEO">Vídeo</SelectItem>
                        <SelectItem value="DOCUMENT">Documento</SelectItem>
                        <SelectItem value="LOCATION">Localização</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  {(formData.headerType === 'TEXT' || !formData.headerType) && (
                    <Input
                      label="Cabeçalho (Texto)"
                      value={formData.headerContent || ''}
                      onChange={(e) => setFormData(prev => ({ ...prev, headerContent: e.target.value }))}
                      placeholder="Ex: ✅ Agendamento Confirmado"
                      maxLength={60}
                    />
                  )}
                  
                  <Textarea
                    label="Corpo da Mensagem *"
                    value={formData.body || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, body: e.target.value }))}
                    placeholder="Use {{1}}, {{2}} para variáveis dinâmicas..."
                    rows={6}
                    error={errors.body}
                  />
                  
                  <Input
                    label="Rodapé"
                    value={formData.footer || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, footer: e.target.value }))}
                    placeholder="Texto opcional no rodapé"
                    maxLength={60}
                  />
                  
                  <div>
                    <Label>Variáveis</Label>
                    <div className="space-y-3 mt-2">
                      {(formData.variables || []).map((v, i) => (
                        <div key={i} className="flex gap-2 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                          <Input
                            label={`Variável {{${i + 1}}} Label`}
                            value={v.label}
                            onChange={(e) => setFormData(prev => ({ ...prev, variables: prev.variables?.map((vv, j) => j === i ? { ...vv, label: e.target.value } : vv) || [] }))}
                            placeholder="Nome do cliente"
                          />
                          <Select
                            value={v.type || 'TEXT'}
                            onValueChange={(val) => setFormData(prev => ({ ...prev, variables: prev.variables?.map((vv, j) => j === i ? { ...vv, type: val as any } : vv) || [] }))}
                          >
                            <SelectTrigger className="w-[140px]"><SelectValue placeholder="Tipo" /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="TEXT">Texto</SelectItem>
                              <SelectItem value="NUMBER">Número</SelectItem>
                              <SelectItem value="DATE">Data</SelectItem>
                              <SelectItem value="CURRENCY">Moeda</SelectItem>
                              <SelectItem value="PHONE">Telefone</SelectItem>
                            </SelectContent>
                          </Select>
                          <Input
                            label="Exemplo"
                            value={v.example}
                            onChange={(e) => setFormData(prev => ({ ...prev, variables: prev.variables?.map((vv, j) => j === i ? { ...vv, example: e.target.value } : vv) || [] }))}
                            placeholder="Maria"
                          />
                          <Label className="flex items-center pt-5">
                            <input type="checkbox" className="w-4 h-4" checked={v.required} onChange={(e) => setFormData(prev => ({ ...prev, variables: prev.variables?.map((vv, j) => j === i ? { ...vv, required: e.target.checked } : vv) || [] }))} />
                            <span className="ml-2 text-sm">Obrigatório</span>
                          </Label>
                          <Button variant="ghost" size="icon" onClick={() => setFormData(prev => ({ ...prev, variables: prev.variables?.filter((_, j) => j !== i) || [] }))} className="text-rose-600"><X className="h-4 w-4" /></Button>
                        </div>
                      ))}
                      <Button variant="outline" size="sm" type="button" onClick={() => setFormData(prev => ({ ...prev, variables: [...(prev.variables || []), { index: (prev.variables?.length || 0) + 1, label: '', type: 'TEXT', example: '', required: true }] }))}>
                        <Plus className="h-4 w-4 mr-2" />Adicionar Variável
                      </Button>
                    </div>
                  </div>
                  
                  <div className="border-t border-border pt-6">
                    <Button type="submit" className="w-full sm:w-auto">{editingTemplate ? 'Salvar Alterações' : 'Criar Template'}</Button>
                  </div>
                </CardContent>
              </Card>
            </form>
          </TabsContent>
          
          <TabsContent value="edit" className="space-y-6">
            <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
              <Card>
                <CardHeader>
                  <CardTitle>Editar Template: {editingTemplate?.name}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Same form as create */}
                  <div className="text-center py-8 text-slate-500">
                    <p>Formulário de edição (mesmo do criar)</p>
                    <Button variant="outline" onClick={resetForm} className="mt-4">Voltar</Button>
                  </div>
                </CardContent>
              </Card>
            </form>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}

function formatDate(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(d);
}

function formatRelativeTime(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  if (diffHours < 1) return 'agora';
  if (diffHours < 24) return `${diffHours}h atrás`;
  return `${diffDays}d atrás`;
}
