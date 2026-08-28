'use client';

import { cn } from '@/lib/utils/helpers';
import { useDndContext, DragOverlay } from '@dnd-kit/core';
import { Avatar } from '@/components/ui/Avatar';
import { Badge, stageBadges, serviceBadges, originBadges } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { MoreHorizontal, Phone, MessageSquare, Calendar, ArrowRight, ExternalLink, Copy, Trash2, Edit2 } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/DropdownMenu';
import { formatCurrency, formatPhone, formatRelativeTime, getInitials, getColorFromString } from '@/lib/utils/helpers';
import type { Lead, LeadStage } from '@/lib/types';

interface LeadCardProps {
  lead: Lead;
  onClick?: () => void;
  onDragStart?: () => void;
  onDragEnd?: () => void;
}

export function LeadCard({ lead, onClick, onDragStart, onDragEnd }: LeadCardProps) {
  const { active } = useDndContext();
  const isDragging = active?.id === lead.id;
  const stageConfig = stageBadges[lead.etapa] || { variant: 'default', label: lead.etapa };
  const serviceConfig = serviceBadges[lead.servico] || { variant: 'secondary', label: lead.servico };
  const originConfig = originBadges[lead.origem] || { variant: 'secondary', label: lead.origem };
  
  const timeInStage = lead.ultimaInteracao 
    ? formatRelativeTime(lead.ultimaInteracao)
    : '—';
  
  const isStale = lead.ultimaInteracao 
    ? (Date.now() - new Date(lead.ultimaInteracao).getTime()) > 4 * 60 * 60 * 1000
    : false;

  return (
    <>
      <div
        className={cn(
          'relative bg-card border border-border rounded-xl p-4 shadow-card transition-all duration-200',
          'hover:shadow-card-hover',
          'group',
          isDragging && 'drag-active rotate-2 shadow-xl z-50 opacity-90',
          stageConfig.variant && `stage-${lead.etapa.toLowerCase()}`
        )}
        onClick={onClick}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick?.(); } }}
      >
        {/* Header with avatar and menu */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <Avatar
              name={lead.nome}
              size="sm"
              className="flex-shrink-0"
            />
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-slate-900 dark:text-slate-50 truncate">
                {lead.nome}
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 truncate">
                {formatPhone(lead.telefone)}
              </p>
            </div>
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors opacity-0 group-hover:opacity-100"
                aria-label="Mais opções"
              >
                <MoreHorizontal className="h-4 w-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={onClick}>
                <Edit2 className="h-4 w-4 mr-2" />
                Editar
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Phone className="h-4 w-4 mr-2" />
                Ligar
              </DropdownMenuItem>
              <DropdownMenuItem>
                <MessageSquare className="h-4 w-4 mr-2" />
                WhatsApp
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <Copy className="h-4 w-4 mr-2" />
                Duplicar
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-rose-600 focus:text-rose-600">
                <Trash2 className="h-4 w-4 mr-2" />
                Excluir
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        
        {/* Badges row */}
        <div className="mt-3 flex flex-wrap gap-2">
          <Badge variant={stageConfig.variant} dot>
            {stageConfig.label}
          </Badge>
          {lead.servico !== 'NAO_DEFINIDO' && (
            <Badge variant={serviceConfig.variant}>
              {serviceConfig.label}
            </Badge>
          )}
          <Badge variant={originConfig.variant} size="sm">
            {originConfig.label}
          </Badge>
        </div>
        
        {/* Value and next action */}
        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {lead.valor && (
              <span className="font-semibold text-brand-700 dark:text-brand-300">
                {formatCurrency(lead.valor)}
              </span>
            )}
            {lead.dataAgendamento && (
              <>
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                <span className="text-sm text-slate-500 dark:text-slate-400">
                  {new Date(lead.dataAgendamento).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}
                </span>
              </>
            )}
          </div>
          
          {isStale && (
            <span className="text-xs text-amber-600 dark:text-amber-400 font-medium flex items-center gap-1">
              <span className="relative h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
              Parado há {timeInStage}
            </span>
          )}
        </div>
        
        {/* Next action */}
        {lead.proximaAcao && (
          <div className="mt-3 p-2 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700">
            <p className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-1">
              <ArrowRight className="h-3 w-3" />
              Próximo: {lead.proximaAcao}
            </p>
          </div>
        )}
        
        {/* Tags */}
        {lead.tags && lead.tags.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {lead.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="px-2 py-0.5 text-xs bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded">
                {tag}
              </span>
            ))}
            {lead.tags.length > 3 && (
              <span className="px-2 py-0.5 text-xs text-slate-400">
                +{lead.tags.length - 3}
              </span>
            )}
          </div>
        )}
      </div>
      
      {/* Drag overlay */}
      <DragOverlay>
        <div className="drag-overlay w-80">
          <div className={cn(
            'bg-card border border-border rounded-xl p-4 shadow-xl',
            stageConfig.variant && `stage-${lead.etapa.toLowerCase()}`
          )}>
            <div className="flex items-center gap-3">
              <Avatar name={lead.nome} size="md" />
              <div>
                <h3 className="font-semibold text-slate-900 dark:text-slate-50">{lead.nome}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">{formatPhone(lead.telefone)}</p>
              </div>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <Badge variant={stageConfig.variant} dot>{stageConfig.label}</Badge>
              {lead.servico !== 'NAO_DEFINIDO' && (
                <Badge variant={serviceConfig.variant}>{serviceConfig.label}</Badge>
              )}
            </div>
          </div>
        </div>
      </DragOverlay>
    </>
  );
}
