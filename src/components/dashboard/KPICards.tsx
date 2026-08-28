'use client';

import * as React from 'react';

import { cn } from '@/lib/utils/helpers';
import { formatCurrency, formatNumber } from '@/lib/utils/helpers';
import { TrendingUp, TrendingDown, Minus, Target, Users, DollarSign, Clock, CheckCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';

interface KPICardProps {
  title: string;
  value: string | number;
  change?: number;
  changeLabel?: string;
  icon: React.ReactNode;
  iconColor: string;
  bgColor: string;
  trend?: 'up' | 'down' | 'neutral';
  onClick?: () => void;
}

export function KPICard({ title, value, change, changeLabel, icon, iconColor, bgColor, trend = 'neutral', onClick }: KPICardProps) {
  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus;
  const trendColor = trend === 'up' ? 'text-emerald-600' : trend === 'down' ? 'text-rose-600' : 'text-slate-400';
  
  return (
    <Card 
      variant="default" 
      padding="md" 
      hover={!!onClick}
      onClick={onClick}
      className="transition-all duration-200"
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</p>
          <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-50">
            {typeof value === 'number' ? formatNumber(value) : value}
          </p>
          {change !== undefined && (
            <div className="mt-2 flex items-center gap-1">
              <TrendIcon className={cn('h-4 w-4', trendColor)} />
              <span className={cn('text-sm font-medium', trendColor)}>
                {change >= 0 ? '+' : ''}{change.toFixed(1)}%
              </span>
              {changeLabel && (
                <span className="text-sm text-slate-500 dark:text-slate-400">{changeLabel}</span>
              )}
            </div>
          )}
        </div>
        <div className={cn('flex h-12 w-12 items-center justify-center rounded-xl', bgColor)}>
          <span className={cn('text-2xl', iconColor)}>{icon}</span>
        </div>
      </div>
    </Card>
  );
}

export function KPICards({ 
  stats 
}: { 
  stats: {
    leadsHoje: number;
    leadsHojeChange: number;
    agendadosHoje: number;
    agendadosHojeChange: number;
    fechadosMes: number;
    fechadosMesChange: number;
    ticketMedio: number;
    ticketMedioChange: number;
  }
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <KPICard
        title="Leads Hoje"
        value={stats.leadsHoje}
        change={stats.leadsHojeChange}
        changeLabel="vs ontem"
        icon={<Users className="h-6 w-6" />}
        iconColor="text-blue-600"
        bgColor="bg-blue-100 dark:bg-blue-900/30"
        trend={stats.leadsHojeChange >= 0 ? 'up' : 'down'}
      />
      <KPICard
        title="Agendados Hoje"
        value={stats.agendadosHoje}
        change={stats.agendadosHojeChange}
        changeLabel="vs ontem"
        icon={<Target className="h-6 w-6" />}
        iconColor="text-violet-600"
        bgColor="bg-violet-100 dark:bg-violet-900/30"
        trend={stats.agendadosHojeChange >= 0 ? 'up' : 'down'}
      />
      <KPICard
        title="Fechados no Mês"
        value={stats.fechadosMes}
        change={stats.fechadosMesChange}
        changeLabel="vs mês anterior"
        icon={<CheckCircle className="h-6 w-6" />}
        iconColor="text-emerald-600"
        bgColor="bg-emerald-100 dark:bg-emerald-900/30"
        trend={stats.fechadosMesChange >= 0 ? 'up' : 'down'}
      />
      <KPICard
        title="Ticket Médio"
        value={formatCurrency(stats.ticketMedio)}
        change={stats.ticketMedioChange}
        changeLabel="vs mês anterior"
        icon={<DollarSign className="h-6 w-6" />}
        iconColor="text-brand-600"
        bgColor="bg-brand-100 dark:bg-brand-900/30"
        trend={stats.ticketMedioChange >= 0 ? 'up' : 'down'}
      />
    </div>
  );
}

// Mock data for development
export const mockStats = {
  leadsHoje: 12,
  leadsHojeChange: 20,
  agendadosHoje: 5,
  agendadosHojeChange: -10,
  fechadosMes: 47,
  fechadosMesChange: 15,
  ticketMedio: 11500,
  ticketMedioChange: 8,
};
