'use client';

import * as React from 'react';

import { KanbanBoard } from '@/components/pipeline/KanbanBoard';
import { KPICards, mockStats } from '@/components/dashboard/KPICards';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge, stageBadges, originBadges } from '@/components/ui/Badge';
import { Avatar, AvatarGroup } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { ScrollArea } from '@/components/ui/ScrollArea';
import { TrendingUp, Target, Users, DollarSign, Clock, Calendar, Activity, ArrowUpRight } from 'lucide-react';
import { formatRelativeTime, formatCurrency, cn } from '@/lib/utils/helpers';
import { useState, useMemo } from 'react';
import type { Lead, LeadStage } from '@/lib/types';

const MOCK_RECENT_ACTIVITY = [
  { id: '1', type: 'lead_created', leadName: 'Maria Silva', leadPhone: '+5549999999999', stage: 'NOVO', origin: 'INSTAGRAM_AD', time: new Date(Date.now() - 30 * 60 * 1000).toISOString() },
  { id: '2', type: 'stage_changed', leadName: 'João Santos', leadPhone: '+5549888888888', fromStage: 'NOVO', toStage: 'QUALIFICADO', time: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() },
  { id: '3', type: 'call_completed', leadName: 'Maria Silva', leadPhone: '+5549999999999', duration: 323, score: 9, time: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString() },
  { id: '4', type: 'template_sent', leadName: 'Maria Silva', leadPhone: '+5549999999999', template: 'agendamento_confirmado', time: new Date(Date.now() - 3 * 60 * 60 * 1000 + 5 * 60 * 1000).toISOString() },
  { id: '5', type: 'lead_created', leadName: 'Pedro Costa', leadPhone: '+5549666666666', stage: 'NOVO', origin: 'INDICACAO', time: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString() },
  { id: '6', type: 'stage_changed', leadName: 'Carla Oliveira', leadPhone: '+5549777777777', fromStage: 'QUALIFICADO', toStage: 'PERDIDO', time: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString() },
  { id: '7', type: 'call_completed', leadName: 'João Santos', leadPhone: '+5549888888888', duration: 187, score: 6, time: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString() },
  { id: '8', type: 'nps_received', leadName: 'Ana Paula', leadPhone: '+5549555555555', score: 9, time: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() },
];

const MOCK_LEADS: Lead[] = [
  { id: '1', nome: 'Maria Silva', telefone: '+5549999999999', origem: 'INSTAGRAM_AD', etapa: 'AGENDADO', servico: 'PREMIUM', dataAgendamento: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), valor: 12000, ultimaInteracao: new Date(Date.now() - 30 * 60 * 1000).toISOString(), tags: ['Agendado'], createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), updatedAt: new Date(Date.now() - 30 * 60 * 1000).toISOString() },
  { id: '2', nome: 'João Santos', telefone: '+5549888888888', origem: 'INSTAGRAM_AD', etapa: 'QUALIFICADO', servico: 'EXPRESS', valor: 8000, ultimaInteracao: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), tags: ['Desconto'], createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() },
  { id: '3', nome: 'Pedro Costa', telefone: '+5549666666666', origem: 'INDICACAO', etapa: 'NOVO', servico: 'NAO_DEFINIDO', ultimaInteracao: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), tags: ['Indicação'], createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), updatedAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString() },
  { id: '4', nome: 'Ana Paula', telefone: '+5549555555555', origem: 'SALAO_PARCEIRO', etapa: 'FECHADO', servico: 'LUXO', valor: 16000, ultimaInteracao: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), tags: ['VIP', 'Fidelizado'], createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() },
];

export default function DashboardPage() {
  const [timeRange, setTimeRange] = useState<'today' | 'week' | 'month'>('week');
  
  const stats = useMemo(() => ({
    leadsHoje: MOCK_LEADS.filter(l => new Date(l.createdAt).toDateString() === new Date().toDateString()).length,
    leadsHojeChange: 20,
    agendadosHoje: MOCK_LEADS.filter(l => l.etapa === 'AGENDADO' && l.dataAgendamento && new Date(l.dataAgendamento).toDateString() === new Date().toDateString()).length,
    agendadosHojeChange: -10,
    fechadosMes: MOCK_LEADS.filter(l => l.etapa === 'FECHADO').length,
    fechadosMesChange: 15,
    ticketMedio: MOCK_LEADS.filter(l => l.valor).reduce((acc, l) => acc + (l.valor || 0), 0) / MOCK_LEADS.filter(l => l.valor).length || 0,
    ticketMedioChange: 8,
  }), []);
  
  const funnelData = useMemo(() => {
    const stages: LeadStage[] = ['NOVO', 'CONTATADO', 'QUALIFICADO', 'AGENDADO', 'FECHADO', 'PERDIDO'];
    return stages.map((stage, i) => {
      const count = MOCK_LEADS.filter(l => l.etapa === stage).length;
      const prevCount = i > 0 ? MOCK_LEADS.filter(l => l.etapa === stages[i-1]).length : MOCK_LEADS.length;
      const conversionRate = prevCount > 0 ? (count / prevCount) * 100 : 0;
      return { stage, count, conversionRate: conversionRate.toFixed(1) };
    });
  }, []);
  
  const leadsByOrigin = useMemo(() => {
    const origins = ['INSTAGRAM_AD', 'INDICACAO', 'ORGANICO', 'SALAO_PARCEIRO', 'WHATSAPP_ORGANICO'] as const;
    return origins.map(origem => ({
      origem,
      count: MOCK_LEADS.filter(l => l.origem === origem).length,
      label: originBadges[origem]?.label || origem,
    })).filter(o => o.count > 0);
  }, []);
  
  const revenueByWeek = useMemo(() => {
    const weeks = ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'];
    return weeks.map((semana, i) => ({
      semana,
      valor: [45000, 52000, 48000, 61000][i] + Math.floor(Math.random() * 5000),
    }));
  }, []);
  
  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50">Dashboard</h1>
            <p className="text-slate-500 mt-1">Visão geral do seu funil de vendas</p>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value as any)}
              className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-600 rounded-lg bg-background"
            >
              <option value="today">Hoje</option>
              <option value="week">Esta semana</option>
              <option value="month">Este mês</option>
            </select>
            <Button variant="outline"><ArrowUpRight className="h-4 w-4 mr-2" />Exportar</Button>
          </div>
        </div>
        
        {/* KPI Cards */}
        <KPICards stats={stats} />
        
        {/* Main Grid */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left: Funnel + Activity */}
          <div className="lg:col-span-2 space-y-6">
            {/* Conversion Funnel */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Funil de Conversão</CardTitle>
                <Badge variant="outline" className="text-xs">Taxa entre etapas</Badge>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {funnelData.map((funnel, i) => {
                    const stageConfig = stageBadges[funnel.stage];
                    const isLast = i === funnelData.length - 1;
                    return (
                      <div key={funnel.stage} className="relative">
                        <div className="flex items-center gap-3">
                          <div className={cn('w-24 flex-shrink-0', isLast ? '' : 'pr-2')}>
                            <Badge variant={stageConfig?.variant || 'default'} dot className="w-full justify-center">
                              {stageConfig?.label || funnel.stage}
                            </Badge>
                          </div>
                          <div className="flex-1 h-8 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden relative">
                            <div 
                              className="h-full bg-brand-600 rounded-full transition-all duration-500 flex items-center justify-end pr-2 text-xs font-medium text-white"
                              style={{ width: `${Math.max(5, (funnel.count / MOCK_LEADS.length) * 100)}%` }}
                            >
                              {funnel.count}
                            </div>
                          </div>
                          <div className="w-16 text-right text-sm font-medium text-slate-600 dark:text-slate-400">
                            {funnel.conversionRate}%
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
            
            {/* Recent Activity */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Atividade Recente</CardTitle>
                <Button variant="ghost" size="sm">Ver todas</Button>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-96">
                  <div className="space-y-4">
                    {MOCK_RECENT_ACTIVITY.map((activity) => {
                      const getActivityIcon = () => {
                        switch (activity.type) {
                          case 'lead_created': return <Users className="h-5 w-5 text-blue-600" />;
                          case 'stage_changed': return <Target className="h-5 w-5 text-violet-600" />;
                          case 'call_completed': return <Activity className="h-5 w-5 text-brand-600" />;
                          case 'template_sent': return <Activity className="h-5 w-5 text-sky-600" />;
                          case 'nps_received': return <TrendingUp className="h-5 w-5 text-emerald-600" />;
                          default: return <Activity className="h-5 w-5" />;
                        }
                      };
                      
                      const getActivityText = () => {
                        switch (activity.type) {
                          case 'lead_created': return `Novo lead: <strong>${activity.leadName}</strong> (${activity.origin})`;
                          case 'stage_changed': return `<strong>${activity.leadName}</strong> movido de ${activity.fromStage ? stageBadges[activity.fromStage]?.label : '—'} para <strong>${activity.toStage ? stageBadges[activity.toStage]?.label : '—'}</strong>`;
                          case 'call_completed': return `Ligação concluída com <strong>${activity.leadName}</strong> • ${formatDuration(activity.duration ?? 0)} • Score: ${activity.score}/10`;
                          case 'template_sent': return `Template <strong>${activity.template}</strong> enviado para <strong>${activity.leadName}</strong>`;
                          case 'nps_received': return `<strong>${activity.leadName}</strong> avaliou com nota ${activity.score}/10`;
                          default: return 'Atividade';
                        }
                      };
                      
                      return (
                        <div key={activity.id} className="flex gap-3 p-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-lg transition-colors">
                          <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                            {getActivityIcon()}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-slate-900 dark:text-slate-50">{getActivityText()}</p>
                            <p className="text-xs text-slate-500 mt-0.5">{formatRelativeTime(activity.time)}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
          
          {/* Right: Leads by Origin + Upcoming + Quick Stats */}
          <div className="space-y-6">
            {/* Leads by Origin */}
            <Card>
              <CardHeader>
                <CardTitle>Leads por Origem</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {leadsByOrigin.map((origin) => (
                    <div key={origin.origem} className="flex items-center gap-3">
                      <Badge variant={originBadges[origin.origem as keyof typeof originBadges]?.variant || 'secondary'} className="w-36 justify-center text-xs">
                        {origin.label}
                      </Badge>
                      <div className="flex-1 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-brand-600 rounded-full"
                          style={{ width: `${(origin.count / MOCK_LEADS.length) * 100}%` }}
                        />
                      </div>
                      <span className="w-10 text-right font-medium text-sm">{origin.count}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            
            {/* Upcoming Appointments */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Próximos Agendamentos</CardTitle>
                <Badge variant="outline">Hoje</Badge>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {MOCK_LEADS.filter(l => l.etapa === 'AGENDADO' && l.dataAgendamento).map((lead) => (
                    <div key={lead.id} className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                      <Avatar name={lead.nome} size="md" />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium">{lead.nome}</p>
                        <p className="text-sm text-slate-500">
                          {lead.dataAgendamento ? formatDate(lead.dataAgendamento) : ''} • {formatCurrency(lead.valor)}
                        </p>
                      </div>
                      <Badge variant="brand" size="sm">{lead.servico}</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            
            {/* Quick Stats Cards */}
            <div className="grid gap-3 sm:grid-cols-2">
              <StatCard icon={<TrendingUp className="h-5 w-5" />} iconColor="text-emerald-600" bgColor="bg-emerald-100 dark:bg-emerald-900/30" title="Taxa Conversão" value="34%" change="+5%" trend="up" />
              <StatCard icon={<Clock className="h-5 w-5" />} iconColor="text-sky-600" bgColor="bg-sky-100 dark:bg-sky-900/30" title="Tempo 1ª Resposta" value="3 min" change="-1 min" trend="up" />
              <StatCard icon={<Target className="h-5 w-5" />} iconColor="text-violet-600" bgColor="bg-violet-100 dark:bg-violet-900/30" title="Agendamentos/Semana" value="18" change="+3" trend="up" />
              <StatCard icon={<DollarSign className="h-5 w-5" />} iconColor="text-amber-600" bgColor="bg-amber-100 dark:bg-amber-900/30" title="Receita Pendente" value={formatCurrency(45000)} change="+12%" trend="up" />
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

function StatCard({ icon, iconColor, bgColor, title, value, change, trend }: { icon: React.ReactNode; iconColor: string; bgColor: string; title: string; value: string; change: string; trend: 'up' | 'down' }) {
  return (
    <Card padding="md" className="transition-all hover:shadow-card-hover">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-500">{title}</p>
          <p className="text-xl font-bold mt-1">{value}</p>
          <p className={cn('text-xs font-medium mt-1', trend === 'up' ? 'text-emerald-600' : 'text-rose-600')}>
            {change} vs período anterior
          </p>
        </div>
        <div className={cn('p-3 rounded-xl', bgColor)}>
          <span className={cn(iconColor)}>{icon}</span>
        </div>
      </div>
    </Card>
  );
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function formatDate(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit' }).format(d);
}
