'use client';

import { cn } from '@/lib/utils/helpers';
import { useState, useEffect } from 'react';
import { X, User, Phone, Calendar, Tag, Star, AlertCircle, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select';
import { Label } from '@/components/ui/Label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/Dialog';
import { Separator } from '@/components/ui/Separator';
import { usePipelineStore } from '@/lib/store/usePipelineStore';
import { useAuthStore } from '@/lib/store/useAuthStore';
import type { Lead, LeadOrigin, ServiceType, LeadStage } from '@/lib/types';

interface LeadFormProps {
  lead: Lead | null;
  onClose: () => void;
  onSubmit: (lead: Lead) => void;
}

const ORIGINS: { value: LeadOrigin; label: string }[] = [
  { value: 'INSTAGRAM_AD', label: 'Instagram Ads' },
  { value: 'INDICACAO', label: 'Indicação' },
  { value: 'ORGANICO', label: 'Orgânico' },
  { value: 'SALAO_PARCEIRO', label: 'Salão Parceiro' },
  { value: 'WHATSAPP_ORGANICO', label: 'WhatsApp Orgânico' },
];

const SERVICES: { value: ServiceType; label: string; price: number }[] = [
  { value: 'EXPRESS', label: 'Express', price: 8000 },
  { value: 'PREMIUM', label: 'Premium', price: 12000 },
  { value: 'LUXO', label: 'Luxo', price: 16000 },
  { value: 'NAO_DEFINIDO', label: 'Não definido', price: 0 },
];

const STAGES: { value: LeadStage; label: string }[] = [
  { value: 'NOVO', label: 'Novo' },
  { value: 'CONTATADO', label: 'Contactado' },
  { value: 'QUALIFICADO', label: 'Qualificado' },
  { value: 'AGENDADO', label: 'Agendado' },
  { value: 'FECHADO', label: 'Fechado' },
  { value: 'PERDIDO', label: 'Perdido' },
];

export function LeadForm({ lead, onClose, onSubmit }: LeadFormProps) {
  const { user } = useAuthStore();
  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    nome: lead?.nome || '',
    telefone: lead?.telefone || '',
    origem: (lead?.origem as LeadOrigin) || 'ORGANICO',
    etapa: (lead?.etapa as LeadStage) || 'NOVO',
    servico: (lead?.servico as ServiceType) || 'NAO_DEFINIDO',
    dataAgendamento: lead?.dataAgendamento ? lead.dataAgendamento.split('T')[0] : '',
    valor: lead?.valor ? (lead.valor / 100).toFixed(2) : '',
    vendedorId: lead?.vendedorId || user?.id || '',
    proximaAcao: lead?.proximaAcao || '',
    tags: lead?.tags.join(', ') || '',
  });
  
  // Auto-fill price when service changes
  useEffect(() => {
    const service = SERVICES.find(s => s.value === formData.servico);
    if (service && service.price > 0 && !formData.valor) {
      setFormData(prev => ({ ...prev, valor: (service.price / 100).toFixed(2) }));
    }
  }, [formData.servico]);
  
  const validateStep = (currentStep: number): boolean => {
    const newErrors: Record<string, string> = {};
    
    if (currentStep === 1) {
      if (!formData.nome.trim()) newErrors.nome = 'Nome é obrigatório';
      if (!formData.telefone.trim()) newErrors.telefone = 'Telefone é obrigatório';
      else if (formData.telefone.replace(/\D/g, '').length < 10) newErrors.telefone = 'Telefone inválido';
    }
    
    if (currentStep === 2) {
      if (formData.etapa !== 'NOVO' && formData.servico === 'NAO_DEFINIDO') {
        newErrors.servico = 'Selecione um serviço para avançar';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateStep(3)) return;
    
    setIsSubmitting(true);
    
    const newLead: Lead = {
      id: lead?.id || `lead_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      nome: formData.nome.trim(),
      telefone: formData.telefone.replace(/\D/g, ''),
      origem: formData.origem as LeadOrigin,
      etapa: formData.etapa as LeadStage,
      servico: formData.servico as ServiceType,
      dataAgendamento: formData.dataAgendamento ? new Date(formData.dataAgendamento).toISOString() : undefined,
      valor: formData.valor ? Math.round(parseFloat(formData.valor) * 100) : undefined,
      vendedorId: formData.vendedorId || undefined,
      proximaAcao: formData.proximaAcao.trim() || undefined,
      tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean),
      ultimaInteracao: new Date().toISOString(),
      createdAt: lead?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    try {
      onSubmit(newLead);
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const handleNext = () => {
    if (validateStep(step)) {
      setStep(prev => Math.min(prev + 1, 3));
    }
  };
  
  const handleBack = () => {
    setStep(prev => Math.max(prev - 1, 1));
  };
  
  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent size="lg" className="max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>{lead ? 'Editar Lead' : 'Novo Lead'}</DialogTitle>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {lead ? 'Atualize as informações do lead' : 'Preencha os dados para criar um novo lead'}
          </p>
        </DialogHeader>
        
        {/* Progress Steps */}
        <div className="mx-6 mb-6">
          <div className="flex items-center justify-between">
            {[
              { num: 1, label: 'Contato', desc: 'Nome, telefone, origem' },
              { num: 2, label: 'Qualificação', desc: 'Serviço, agendamento, valor' },
              { num: 3, label: 'Finalizar', desc: 'Vendedor, ações, tags' },
            ].map((s, i) => (
              <React.Fragment key={s.num}>
                <div className="flex flex-col items-center">
                  <div className={cn(
                    'relative flex h-10 w-10 items-center justify-center rounded-full text-sm font-medium transition-colors',
                    step > s.num ? 'bg-brand-600 text-white' :
                    step === s.num ? 'bg-brand-600 text-white ring-4 ring-brand-200 dark:ring-brand-800' :
                    'bg-slate-200 dark:bg-slate-700 text-slate-500'
                  )}>
                    {step > s.num ? <CheckCircle className="h-5 w-5" /> : s.num}
                  </div>
                  <p className={cn('mt-1 text-xs font-medium text-center w-28',
                    step >= s.num ? 'text-slate-900 dark:text-slate-50' : 'text-slate-400'
                  )}>
                    {s.label}
                  </p>
                  <p className={cn('text-[10px] text-center w-28',
                    step >= s.num ? 'text-slate-500' : 'text-slate-400'
                  )}>
                    {s.desc}
                  </p>
                </div>
                {i < 2 && (
                  <div className={cn(
                    'flex-1 h-0.5 mx-2',
                    step > i + 1 ? 'bg-brand-600' : 'bg-slate-200 dark:bg-slate-700'
                  )} />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
        
        <form onSubmit={handleSubmit} className="px-6">
          {/* Step 1: Contato */}
          {step === 1 && (
            <div className="space-y-4 animate-in fade-in-0 slide-in-from-right-2">
              <h3 className="text-lg font-medium text-slate-900 dark:text-slate-50 mb-4 flex items-center gap-2">
                <User className="h-5 w-5 text-brand-600" />
                Informações de Contato
              </h3>
              
              <Input
                label="Nome completo *"
                value={formData.nome}
                onChange={(e) => setFormData(prev => ({ ...prev, nome: e.target.value }))}
                placeholder="Maria Silva"
                error={errors.nome}
                autoFocus
              />
              
              <Input
                label="Telefone *"
                value={formData.telefone}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, '');
                  let formatted = value;
                  if (value.length <= 11) {
                    if (value.length >= 11) formatted = value.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
                    else if (value.length >= 6) formatted = value.replace(/(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3');
                    else if (value.length >= 2) formatted = value.replace(/(\d{2})(\d{0,5})/, '($1) $2');
                  }
                  setFormData(prev => ({ ...prev, telefone: formatted }));
                }}
                placeholder="(49) 99999-9999"
                error={errors.telefone}
              />
              
              <Select
                value={formData.origem}
                onValueChange={(v) => setFormData(prev => ({ ...prev, origem: v as LeadOrigin }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Origem do lead" />
                </SelectTrigger>
                <SelectContent>
                  {ORIGINS.map(o => (
                    <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          
          {/* Step 2: Qualificação */}
          {step === 2 && (
            <div className="space-y-4 animate-in fade-in-0">
              <h3 className="text-lg font-medium text-slate-900 dark:text-slate-50 mb-4 flex items-center gap-2">
                <Star className="h-5 w-5 text-brand-600" />
                Qualificação
              </h3>
              
              <Select
                value={formData.servico}
                onValueChange={(v) => setFormData(prev => ({ ...prev, servico: v as ServiceType }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o serviço" />
                </SelectTrigger>
                <SelectContent>
                  {SERVICES.map(s => (
                    <SelectItem key={s.value} value={s.value}>
                      <div className="flex w-full justify-between">
                        <span>{s.label}</span>
                        {s.price > 0 && <span className="text-slate-500">R$ {(s.price/100).toFixed(2).replace('.', ',')}</span>}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              <Input
                label="Data do Agendamento"
                type="date"
                value={formData.dataAgendamento}
                onChange={(e) => setFormData(prev => ({ ...prev, dataAgendamento: e.target.value }))}
                min={new Date().toISOString().split('T')[0]}
              />
              
              <Input
                label="Valor (R$)"
                type="number"
                step="0.01"
                min="0"
                value={formData.valor}
                onChange={(e) => setFormData(prev => ({ ...prev, valor: e.target.value }))}
                placeholder="0,00"
              />
              
              <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700">
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  <strong>Dica:</strong> O valor é preenchido automaticamente ao escolher o serviço.
                  Altere apenas se houver desconto ou acréscimo.
                </p>
              </div>
            </div>
          )}
          
          {/* Step 3: Finalizar */}
          {step === 3 && (
            <div className="space-y-4 animate-in fade-in-0 slide-in-from-left-2">
              <h3 className="text-lg font-medium text-slate-900 dark:text-slate-50 mb-4 flex items-center gap-2">
                <Tag className="h-5 w-5 text-brand-600" />
                Finalização
              </h3>
              
              <Select
                value={formData.etapa}
                onValueChange={(v) => setFormData(prev => ({ ...prev, etapa: v as LeadStage }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Etapa inicial" />
                </SelectTrigger>
                <SelectContent>
                  {STAGES.map(s => (
                    <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              <Select
                value={formData.vendedorId}
                onValueChange={(v) => setFormData(prev => ({ ...prev, vendedorId: v }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Responsável (opcional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Não atribuir</SelectItem>
                  {user && <SelectItem key={user.id} value={user.id}>{user.name || user.email} (Eu)</SelectItem>}
                  {/* Outros vendedores viriam do store */}
                </SelectContent>
              </Select>
              
              <Textarea
                label="Próxima Ação"
                value={formData.proximaAcao}
                onChange={(e) => setFormData(prev => ({ ...prev, proximaAcao: e.target.value }))}
                placeholder="Ex: Ligar amanhã 14h para confirmar horário"
                rows={2}
              />
              
              <Input
                label="Tags (separadas por vírgula)"
                value={formData.tags}
                onChange={(e) => setFormData(prev => ({ ...prev, tags: e.target.value }))}
                placeholder="Urgente, Indicação, VIP, Reativação"
              />
              
              <Separator className="my-4" />
              
              <DialogFooter>
                <Button type="button" variant="outline" onClick={handleBack} disabled={step === 1}>
                  Voltar
                </Button>
                {step < 3 ? (
                  <Button type="button" onClick={handleNext} disabled={isSubmitting}>
                    Próximo
                    <svg className="h-4 w-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                  </Button>
                ) : (
                  <Button type="submit" disabled={isSubmitting} className="ml-auto">
                    {isSubmitting ? 'Salvando...' : lead ? 'Atualizar' : 'Criar Lead'}
                  </Button>
                )}
              </DialogFooter>
            </div>
          )}
        </form>
      </DialogContent>
    </Dialog>
  );
}