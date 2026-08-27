'use client';

import { cn } from '@/lib/utils/helpers';
import { useDroppable } from '@dnd-kit/core';
import { Plus, Filter, ChevronDown } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LeadCard } from './LeadCard';
import type { Lead, LeadStage } from '@/lib/types';

interface KanbanColumnProps {
  stage: LeadStage;
  title: string;
  leads: Lead[];
  onLeadClick: (lead: Lead) => void;
  onAddLead: (stage: LeadStage) => void;
  isDraggingOver: boolean;
  count: number;
}

const stageColors: Record<LeadStage, string> = {
  NOVO: 'bg-blue-500',
  CONTATADO: 'bg-sky-500',
  QUALIFICADO: 'bg-amber-500',
  AGENDADO: 'bg-violet-500',
  FECHADO: 'bg-brand-500',
  PERDIDO: 'bg-rose-500',
};

export function KanbanColumn({ stage, title, leads, onLeadClick, onAddLead, isDraggingOver, count }: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: stage });
  
  const colorClass = stageColors[stage];
  
  return (
    <div
      ref={setNodeRef}
      className={cn(
        'flex flex-col min-h-[calc(100vh-200px)] max-h-[calc(100vh-200px)] w-80 flex-shrink-0 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-border',
        'transition-all duration-200',
        isOver && 'ring-2 ring-brand-500 bg-brand-50/50 dark:bg-brand-900/20',
        isDraggingOver && 'shadow-lg'
      )}
    >
      {/* Column Header */}
      <div className={cn(
        'flex items-center justify-between p-3 rounded-t-xl border-b border-border',
        `border-l-4 ${colorClass.replace('bg-', 'border-')}`
      )}>
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-slate-900 dark:text-slate-50">{title}</h3>
          <Badge variant="default" className="bg-slate-200 dark:bg-slate-700">
            {count}
          </Badge>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onAddLead(stage)}
          className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 h-8 w-8"
          aria-label={`Adicionar lead em ${title}`}
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>
      
      {/* Leads List */}
      <div
        className="kanban-column-content flex-1 overflow-y-auto p-2 space-y-2"
        role="list"
        aria-label={`Leads em ${title}`}
      >
        {leads.length === 0 ? (
          <div className={cn(
            'flex flex-col items-center justify-center h-full py-8 px-4 text-center',
            isOver && 'bg-brand-50/50 dark:bg-brand-900/20 border-2 border-dashed border-brand-500 rounded-lg'
          )}>
            <div className={cn('h-12 w-12 rounded-full flex items-center justify-center mb-3', `${colorClass}/20`)}>
              <Plus className={cn('h-6 w-6', colorClass.replace('bg-', 'text-'))} />
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Nenhum lead nesta etapa
            </p>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
              Arraste um lead aqui ou clique em +
            </p>
          </div>
        ) : (
          leads.map((lead) => (
            <LeadCard
              key={lead.id}
              lead={lead}
              onClick={() => onLeadClick(lead)}
            />
          ))
        )}
      </div>
    </div>
  );
}