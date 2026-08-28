'use client';

import * as React from 'react';

import { cn } from '@/lib/utils/helpers';
import { useState } from 'react';
import { X, User, Phone, Calendar, MapPin, DollarSign, Tag, MessageSquare, Phone as PhoneIcon, Mail, Truck, Star, ArrowLeft, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select';
import { Badge, stageBadges, serviceBadges, originBadges } from '@/components/ui/Badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/Tabs';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/Card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/Dialog';
import { Avatar } from '@/components/ui/Avatar';
import { Separator } from '@/components/ui/Separator';
import { Label } from '@/components/ui/Label';
import { Checkbox } from '@/components/ui/Checkbox';
import { formatCurrency, formatPhone, formatDate, formatDateTime, formatRelativeTime, getInitials } from '@/lib/utils/helpers';
import { usePipelineStore } from '@/lib/store/usePipelineStore';
import type { Lead, LeadStage, LeadOrigin, ServiceType } from '@/lib/types';

interface LeadDetailModalProps {
  lead: Lead;
  onClose: () => void;
  onUpdate: (lead: Lead) => void;
  onDelete: (leadId: string) => void;
}

const STAGE_ORDER: LeadStage[] = ['NOVO', 'CONTATADO', 'QUALIFICADO', 'AGENDADO', 'FECHADO', 'PERDIDO'];
const ORIGINS: LeadOrigin[] = ['INSTAGRAM_AD', 'INDICACAO', 'ORGANICO', 'SALAO_PARCEIRO', 'WHATSAPP_ORGANICO'];
const SERVICES: ServiceType[] = ['EXPRESS', 'PREMIUM', 'LUXO', 'NAO_DEFINIDO'];

export function LeadDetailModal({ lead, onClose, onUpdate, onDelete }: LeadDetailModalProps) {
  const [activeTab, setActiveTab] = useState('detalhes');
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    nome: lead.nome,
    telefone: lead.telefone,
    origem: lead.origem,
    etapa: lead.etapa,
    servico: lead.servico,
    dataAgendamento: lead.dataAgendamento ? lead.dataAgendamento.split('T')[0] : '',
    valor: lead.valor?.toString() || '',
    proximaAcao: lead.proximaAcao || '',
    tags: lead.tags.join(', '),
  });
  
  const currentStageIndex = STAGE_ORDER.indexOf(lead.etapa);
  const canMoveForward = currentStageIndex < STAGE_ORDER.length - 1;
  const canMoveBackward = currentStageIndex > 0;
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const updatedLead: Lead = {
      ...lead,
      nome: formData.nome,
      telefone: formData.telefone,
      origem: formData.origem as LeadOrigin,
      etapa: formData.etapa as LeadStage,
      servico: formData.servico as ServiceType,
      dataAgendamento: formData.dataAgendamento ? new Date(formData.dataAgendamento).toISOString() : undefined,
      valor: formData.valor ? parseInt(formData.valor) * 100 : undefined,
      proximaAcao: formData.proximaAcao || undefined,
      tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean),
      updatedAt: new Date().toISOString(),
    };
    onUpdate(updatedLead);
    setEditMode(false);
  };
  
  const handleStageChange = (direction: 'next' | 'prev') => {
    const newIndex = currentStageIndex + (direction === 'next' ? 1 : -1);
    if (newIndex >= 0 && newIndex < STAGE_ORDER.length) {
      const newStage = STAGE_ORDER[newIndex];
      setFormData(prev => ({ ...prev, etapa: newStage }));
      const updatedLead = { ...lead, etapa: newStage, updatedAt: new Date().toISOString() };
      onUpdate(updatedLead);
    }
  };
  
  const stageConfig = stageBadges[lead.etapa] || { variant: 'default', label: lead.etapa };
  const serviceConfig = serviceBadges[lead.servico] || { variant: 'secondary', label: lead.servico };
  const originConfig = originBadges[lead.origem] || { variant: 'secondary', label: lead.origem };
  
  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent size="2xl" className="max-h-[90vh]">
        <DialogHeader className="flex flex-row items-center justify-between pb-4">
          <div className="flex items-center gap-3">
            <Avatar name={lead.nome} size="lg" />
            <div>
              <DialogTitle className="text-xl">{lead.nome}</DialogTitle>
              <p className="text-sm text-slate-500 dark:text-slate-400">{formatPhone(lead.telefone)}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={stageConfig.variant} dot className="text-sm">
              {stageConfig.label}
            </Badge>
            {!editMode && canMoveBackward && (
              <Button variant="outline" size="sm" onClick={() => handleStageChange('prev')}>
                <ArrowLeft className="h-4 w-4 mr-1" />
                Voltar
              </Button>
            )}
            {!editMode && canMoveForward && (
              <Button variant="brand" size="sm" onClick={() => handleStageChange('next')}>
                Avançar
                <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            )}
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-5 w-5" />
            </Button>
          </div>
        </DialogHeader>
        
        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 overflow-hidden">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="detalhes">Detalhes</TabsTrigger>
            <TabsTrigger value="conversa">Conversa</TabsTrigger>
            <TabsTrigger value="ligacoes">Ligações</TabsTrigger>
            <TabsTrigger value="ia">Análise IA</TabsTrigger>
            <TabsTrigger value="anexos">Anexos</TabsTrigger>
          </TabsList>
          
          <TabsContent value="detalhes" className="h-[calc(100%-60px)] overflow-y-auto p-4">
            {editMode ? (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Nome *"
                    value={formData.nome}
                    onChange={(e) => setFormData(prev => ({ ...prev, nome: e.target.value }))}
                    required
                  />
                  <Input
                    label="Telefone *"
                    value={formData.telefone}
                    onChange={(e) => setFormData(prev => ({ ...prev, telefone: e.target.value }))}
                    placeholder="(49) 99999-9999"
                    required
                  />
                  <Select value={formData.origem} onValueChange={(v) => setFormData(prev => ({ ...prev, origem: v as LeadOrigin }))}>
                    <SelectTrigger><SelectValue placeholder="Origem" /></SelectTrigger>
                    <SelectContent>
                      {ORIGINS.map(o => <SelectItem key={o} value={o}>{originBadges[o]?.label || o}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <Select value={formData.servico} onValueChange={(v) => setFormData(prev => ({ ...prev, servico: v as ServiceType }))}>
                    <SelectTrigger><SelectValue placeholder="Serviço" /></SelectTrigger>
                    <SelectContent>
                      {SERVICES.map(s => <SelectItem key={s} value={s}>{serviceBadges[s]?.label || s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <Input
                    label="Data Agendamento"
                    type="date"
                    value={formData.dataAgendamento}
                    onChange={(e) => setFormData(prev => ({ ...prev, dataAgendamento: e.target.value }))}
                  />
                  <Input
                    label="Valor (R$)"
                    type="number"
                    step="0.01"
                    value={formData.valor}
                    onChange={(e) => setFormData(prev => ({ ...prev, valor: e.target.value }))}
                    placeholder="0,00"
                  />
                </div>
                
                <div>
                  <Label>Próxima Ação</Label>
                  <Textarea
                    value={formData.proximaAcao}
                    onChange={(e) => setFormData(prev => ({ ...prev, proximaAcao: e.target.value }))}
                    placeholder="Ex: Ligar amanhã 14h para confirmar horário"
                    rows={2}
                  />
                </div>
                
                <div>
                  <Label>Tags (separadas por vírgula)</Label>
                  <Input
                    value={formData.tags}
                    onChange={(e) => setFormData(prev => ({ ...prev, tags: e.target.value }))}
                    placeholder="Urgente, Indicação, VIP"
                  />
                </div>
                
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setEditMode(false)}>Cancelar</Button>
                  <Button type="submit">Salvar alterações</Button>
                </DialogFooter>
              </form>
            ) : (
              <div className="space-y-6">
                {/* Quick Actions */}
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" onClick={() => setEditMode(true)}>
                    <svg className="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                    Editar
                  </Button>
                  <Button variant="outline" size="sm">
                    <MessageSquare className="h-4 w-4 mr-2" />
                    WhatsApp
                  </Button>
                  <Button variant="outline" size="sm">
                    <PhoneIcon className="h-4 w-4 mr-2" />
                    Ligar
                  </Button>
                  <Button variant="outline" size="sm">
                    <Calendar className="h-4 w-4 mr-2" />
                    Agendar
                  </Button>
                  <Button variant="destructive" size="sm" onClick={() => { if(confirm('Excluir este lead?')) onDelete(lead.id); }}>
                    <svg className="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    Excluir
                  </Button>
                </div>
                
                <Separator />
                
                {/* Info Grid */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <InfoCard icon={<User className="h-5 w-5" />} label="Nome" value={lead.nome} />
                  <InfoCard icon={<Phone className="h-5 w-5" />} label="Telefone" value={formatPhone(lead.telefone)} />
                  <InfoCard icon={<Tag className="h-5 w-5" />} label="Origem" value={
                    <Badge variant={originConfig.variant}>{originConfig.label}</Badge>
                  } />
                  <InfoCard icon={<Star className="h-5 w-5" />} label="Serviço" value={
                    lead.servico !== 'NAO_DEFINIDO' ? (
                      <Badge variant={serviceConfig.variant}>{serviceConfig.label}</Badge>
                    ) : 'Não definido'
                  } />
                  <InfoCard icon={<DollarSign className="h-5 w-5" />} label="Valor" value={lead.valor ? formatCurrency(lead.valor) : '—'} />
                  <InfoCard icon={<Calendar className="h-5 w-5" />} label="Agendamento" value={
                    lead.dataAgendamento ? formatDateTime(lead.dataAgendamento) : 'Não agendado'
                  } />
                  <InfoCard icon={<MessageSquare className="h-5 w-5" />} label="Próxima Ação" value={lead.proximaAcao || '—'} />
                  <InfoCard icon={<MapPin className="h-5 w-5" />} label="Última Interação" value={formatRelativeTime(lead.ultimaInteracao)} />
                  <InfoCard icon={<Truck className="h-5 w-5" />} label="Criado em" value={formatDateTime(lead.createdAt)} />
                </div>
                
                {/* Tags */}
                {lead.tags && lead.tags.length > 0 && (
                  <div>
                    <h4 className="font-medium text-slate-900 dark:text-slate-50 mb-2">Tags</h4>
                    <div className="flex flex-wrap gap-2">
                      {lead.tags.map((tag) => (
                        <Badge key={tag} variant="secondary" size="sm">{tag}</Badge>
                      ))}
                    </div>
                  </div>
                )}
                
                {/* Stage History */}
                <div>
                  <h4 className="font-medium text-slate-900 dark:text-slate-50 mb-3">Histórico de Etapas</h4>
                  <div className="space-y-3">
                    {STAGE_ORDER.map((stage, index) => {
                      const isCurrent = stage === lead.etapa;
                      const isPast = index < currentStageIndex;
                      return (
                        <div key={stage} className={cn('flex items-center gap-3', isCurrent && 'bg-brand-50 dark:bg-brand-900/20 rounded-lg p-3')}>
                          <div className={cn(
                            'flex-shrink-0 h-10 w-10 rounded-full flex items-center justify-center',
                            isPast ? 'bg-brand-600' : isCurrent ? 'bg-brand-600 ring-4 ring-brand-200 dark:ring-brand-800' : 'bg-slate-200 dark:bg-slate-700'
                          )}>
                            {isPast ? (
                              <svg className="h-5 w-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                            ) : isCurrent ? (
                              <div className={cn('h-2.5 w-2.5 rounded-full', `bg-${stageColors[stage].replace('bg-', '')}`)} />
                            ) : (
                              <span className="text-slate-400 text-xs font-medium">{index + 1}</span>
                            )}
                          </div>
                          <div className="flex-1">
                            <p className={cn('font-medium', isCurrent ? 'text-brand-700 dark:text-brand-300' : 'text-slate-900 dark:text-slate-50')}>
                              {stageBadges[stage]?.label || stage}
                            </p>
                            <p className="text-sm text-slate-500">
                              {isPast ? 'Concluído' : isCurrent ? 'Atual' : 'Pendente'}
                            </p>
                          </div>
                          {isCurrent && <Badge variant={stageConfig.variant} dot>{stageConfig.label}</Badge>}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </TabsContent>
          
          <TabsContent value="conversa" className="h-[calc(100%-60px)] overflow-y-auto p-4">
            <div className="text-center py-12 text-slate-500">
              <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="font-medium">Integração com Inbox</p>
              <p className="text-sm mt-1">As conversas aparecem no Inbox compartilhado</p>
            </div>
          </TabsContent>
          
          <TabsContent value="ligacoes" className="h-[calc(100%-60px)] overflow-y-auto p-4">
            <div className="text-center py-12 text-slate-500">
              <PhoneIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="font-medium">Ligações vinculadas</p>
              <p className="text-sm mt-1">As ligações aparecem na aba Ligações</p>
            </div>
          </TabsContent>
          
          <TabsContent value="ia" className="h-[calc(100%-60px)] overflow-y-auto p-4">
            {lead.analiseIA ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-slate-900 dark:text-slate-50">Análise da IA</h4>
                  <Badge variant={lead.analiseIA.score >= 7 ? 'success' : lead.analiseIA.score >= 4 ? 'warning' : 'destructive'}>
                    Score: {lead.analiseIA.score}/10
                  </Badge>
                </div>
                <Card>
                  <CardContent className="pt-6">
                    <div className="space-y-4">
                      <div>
                        <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Resumo</p>
                        <p className="text-slate-900 dark:text-slate-50">{lead.analiseIA.resumo}</p>
                      </div>
                      {lead.analiseIA.objecoes.length > 0 && (
                        <div>
                          <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Objeções</p>
                          <div className="flex flex-wrap gap-2">
                            {lead.analiseIA.objecoes.map(o => (
                              <Badge key={o} variant="warning" size="sm">{o}</Badge>
                            ))}
                          </div>
                        </div>
                      )}
                      <div>
                        <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Próximos Passos</p>
                        <div className="flex flex-wrap gap-2">
                          {lead.analiseIA.proximosPassos.map(p => (
                            <Badge key={p} variant="info" size="sm">{p}</Badge>
                          ))}
                        </div>
                      </div>
                      <div className="bg-brand-50 dark:bg-brand-900/20 rounded-lg p-4 border border-brand-200 dark:border-brand-800">
                        <p className="text-sm font-medium text-brand-700 dark:text-brand-300 mb-1 flex items-center gap-1">
                          <Star className="h-4 w-4" />
                          Dica de Coaching
                        </p>
                        <p className="text-brand-900 dark:text-brand-100">{lead.analiseIA.coachingDica}</p>
                      </div>
                      <div className="text-xs text-slate-500">
                        Analisado em: {formatDateTime(lead.analiseIA.analyzedAt)}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : (
              <div className="text-center py-12 text-slate-500">
                <svg className="h-12 w-12 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
                <p className="font-medium">Nenhuma análise de IA disponível</p>
                <p className="text-sm mt-1">Faça uma ligação para gerar análise automática</p>
              </div>
            )}
          </TabsContent>
          
          <TabsContent value="anexos" className="h-[calc(100%-60px)] overflow-y-auto p-4">
            <div className="text-center py-12 text-slate-500">
              <svg className="h-12 w-12 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg>
              <p className="font-medium">Nenhum anexo</p>
              <p className="text-sm mt-1">Arraste fotos do carro aqui</p>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

function InfoCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: React.ReactNode }) {
  return (
    <Card className="p-4">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
          {icon}
        </div>
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
          <p className="font-medium text-slate-900 dark:text-slate-50">{value}</p>
        </div>
      </div>
    </Card>
  );
}

const stageColors: Record<LeadStage, string> = {
  NOVO: 'blue',
  CONTATADO: 'sky',
  QUALIFICADO: 'amber',
  AGENDADO: 'violet',
  FECHADO: 'brand',
  PERDIDO: 'rose',
};
