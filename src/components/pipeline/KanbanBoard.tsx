'use client';

import { cn } from '@/lib/utils/helpers';
import { useState, useCallback, useMemo } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragStartEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { autoScroll } from '@dnd-kit/utilities';
import { Search, Filter, Funnel, Download, RefreshCw, Plus } from 'lucide-react';
import { ScrollArea } from '@/components/ui/ScrollArea';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select';
import { Badge, stageBadges } from '@/components/ui/Badge';
import { Avatar, AvatarGroup } from '@/components/ui/Avatar';
import { KanbanColumn } from './KanbanColumn';
import { LeadCard } from './LeadCard';
import { LeadDetailModal } from './LeadDetailModal';
import { LeadForm } from './LeadForm';
import { usePipelineStore } from '@/lib/store/usePipelineStore';
import type { Lead, LeadStage, LeadFilters, LeadOrigin, ServiceType } from '@/lib/types';

const STAGES: { key: LeadStage; title: string; color: string }[] = [
  { key: 'NOVO', title: 'Novo', color: 'bg-blue-500' },
  { key: 'CONTATADO', title: 'Contactado', color: 'bg-sky-500' },
  { key: 'QUALIFICADO', title: 'Qualificado', color: 'bg-amber-500' },
  { key: 'AGENDADO', title: 'Agendado', color: 'bg-violet-500' },
  { key: 'FECHADO', title: 'Fechado', color: 'bg-brand-500' },
  { key: 'PERDIDO', title: 'Perdido', color: 'bg-rose-500' },
];

const ORIGINS: { value: LeadOrigin; label: string }[] = [
  { value: 'INSTAGRAM_AD', label: 'Instagram Ads' },
  { value: 'INDICACAO', label: 'Indicação' },
  { value: 'ORGANICO', label: 'Orgânico' },
  { value: 'SALAO_PARCEIRO', label: 'Salão Parceiro' },
  { value: 'WHATSAPP_ORGANICO', label: 'WhatsApp Orgânico' },
];

const SERVICES: { value: ServiceType; label: string }[] = [
  { value: 'EXPRESS', label: 'Express (R$ 80)' },
  { value: 'PREMIUM', label: 'Premium (R$ 120)' },
  { value: 'LUXO', label: 'Luxo (R$ 160)' },
  { value: 'NAO_DEFINIDO', label: 'Não definido' },
];

export function KanbanBoard() {
  const {
    leads,
    filters,
    selectedLeadId,
    setLeads,
    setFilters,
    resetFilters,
    moveLead,
    addLead,
    updateLead,
    removeLead,
    setSelectedLead,
    setDragOverColumn,
    setLoading,
    setError,
  } = usePipelineStore();
  
  const [searchQuery, setSearchQuery] = useState(filters.search || '');
  const [selectedVendedor, setSelectedVendedor] = useState(filters.vendedorId || '');
  const [selectedOrigem, setSelectedOrigem] = useState(filters.origem || '');
  const [showFilters, setShowFilters] = useState(false);
  const [isAddingLead, setIsAddingLead] = useState(false);
  const [draggingLeadId, setDraggingLeadId] = useState<string | null>(null);
  
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );
  
  // Filter leads based on current filters
  const filteredLeads = useMemo(() => {
    return leads.filter((lead) => {
      if (searchQuery && !lead.nome.toLowerCase().includes(searchQuery.toLowerCase()) 
        && !lead.telefone.includes(searchQuery.replace(/\D/g, ''))) {
        return false;
      }
      if (filters.etapa && lead.etapa !== filters.etapa) return false;
      if (filters.origem && lead.origem !== filters.origem) return false;
      if (filters.vendedorId && lead.vendedorId !== filters.vendedorId) return false;
      if (filters.tags && filters.tags.length > 0) {
        if (!filters.tags.some(tag => lead.tags.includes(tag))) return false;
      }
      return true;
    });
  }, [leads, searchQuery, filters]);
  
  // Group leads by stage
  const leadsByStage = useMemo(() => {
    const grouped: Record<LeadStage, Lead[]> = {
      NOVO: [],
      CONTATADO: [],
      QUALIFICADO: [],
      AGENDADO: [],
      FECHADO: [],
      PERDIDO: [],
    };
    filteredLeads.forEach((lead) => {
      grouped[lead.etapa].push(lead);
    });
    return grouped;
  }, [filteredLeads]);
  
  const handleDragStart = useCallback((event: DragStartEvent) => {
    setDraggingLeadId(event.active.id as string);
    setDragOverColumn(null);
  }, []);
  
  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event;
    setDraggingLeadId(null);
    setDragOverColumn(null);
    
    if (over && active.id !== over.id) {
      const leadId = active.id as string;
      const newStage = over.id as LeadStage;
      
      if (STAGES.some(s => s.key === newStage)) {
        moveLead(leadId, newStage);
      }
    }
  }, [moveLead]);
  
  const handleDragOver = useCallback((event: DragEndEvent) => {
    if (event.over) {
      setDragOverColumn(event.over.id as LeadStage);
    }
  }, []);
  
  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setFilters({ search: value || undefined });
  };
  
  const handleFilterChange = (key: keyof LeadFilters, value: string | undefined) => {
    setFilters({ [key]: value });
    if (key === 'origem') setSelectedOrigem(value || '');
    if (key === 'vendedorId') setSelectedVendedor(value || '');
  };
  
  const handleLeadClick = (lead: Lead) => {
    setSelectedLead(lead.id);
  };
  
  const handleAddLead = (stage: LeadStage) => {
    setIsAddingLead(true);
    setSelectedLead(null);
  };
  
  const handleLeadCreated = (newLead: Lead) => {
    addLead(newLead);
    setIsAddingLead(false);
  };
  
  const handleLeadUpdated = (updatedLead: Lead) => {
    updateLead(updatedLead.id, updatedLead);
    setSelectedLead(null);
  };
  
  const handleLeadDeleted = (leadId: string) => {
    removeLead(leadId);
    setSelectedLead(null);
  };
  
  const totalLeads = leads.length;
  const stagedLeads = STAGES.map(s => leadsByStage[s.key] || []);
  
  return (
    <div className="h-[calc(100vh-80px)] flex flex-col">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-card border-b border-border">
        <div className="flex items-center gap-4 flex-1">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50">Pipeline</h1>
          
          <div className="flex items-center gap-2 flex-1 max-w-md">
            <Input
              placeholder="Buscar leads..."
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              leftIcon={<Search className="h-4 w-4" />}
              className="w-full"
            />
          </div>
        </div>
        
        <div className="flex items-center gap-2 flex-wrap">
          <div className="hidden sm:flex items-center gap-2">
            <Select value={selectedOrigem} onValueChange={(v) => handleFilterChange('origem', v || undefined)}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Origem" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Todas</SelectItem>
                {ORIGINS.map((o) => (
                  <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Select value={selectedVendedor} onValueChange={(v) => handleFilterChange('vendedorId', v || undefined)}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Vendedor" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Todos</SelectItem>
                {/* Vendedores viriam do store/auth */}
              </SelectContent>
            </Select>
          </div>
          
          <Button variant="outline" size="sm" onClick={() => setShowFilters(!showFilters)}>
            <Filter className="h-4 w-4 mr-2" />
            Filtros
          </Button>
          
          <Button variant="outline" size="sm" onClick={() => { /* export */ }}>
            <Download className="h-4 w-4 mr-2" />
            Exportar
          </Button>
          
          <Button variant="secondary" size="sm" onClick={() => { /* refresh */ }}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Atualizar
          </Button>
          
          <Button onClick={() => handleAddLead('NOVO')}>
            <Plus className="h-4 w-4 mr-2" />
            Novo Lead
          </Button>
        </div>
      </div>
      
      {/* Advanced Filters */}
      {showFilters && (
        <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border-b border-border">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Select value={filters.etapa || ''} onValueChange={(v) => handleFilterChange('etapa', v || undefined)}>
              <SelectTrigger>
                <SelectValue placeholder="Etapa" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Todas</SelectItem>
                {STAGES.map((s) => (
                  <SelectItem key={s.key} value={s.key}>{s.title}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Input
              placeholder="Data início"
              type="date"
              value={filters.dataInicio || ''}
              onChange={(e) => handleFilterChange('dataInicio', e.target.value || undefined)}
            />
            
            <Input
              placeholder="Data fim"
              type="date"
              value={filters.dataFim || ''}
              onChange={(e) => handleFilterChange('dataFim', e.target.value || undefined)}
            />
            
            <Button variant="outline" onClick={resetFilters}>
              Limpar filtros
            </Button>
          </div>
        </div>
      )}
      
      {/* Kanban Board */}
      <div className="flex-1 overflow-auto p-4">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragOver={handleDragOver}
        >
          <SortableContext
            items={STAGES.map(s => s.key)}
            strategy={verticalListSortingStrategy}
          >
            <div className="flex gap-4 min-w-max pb-4" role="list" aria-label="Pipeline de vendas">
              {STAGES.map(({ key: stage, title }) => (
                <KanbanColumn
                  key={stage}
                  stage={stage}
                  title={title}
                  leads={leadsByStage[stage] || []}
                  onLeadClick={handleLeadClick}
                  onAddLead={handleAddLead}
                  isDraggingOver={draggingLeadId !== null}
                  count={leadsByStage[stage]?.length || 0}
                />
              ))}
              
              {/* Add new column placeholder */}
              <div className="w-80 flex-shrink-0">
                <Button variant="ghost" className="w-full h-full min-h-[calc(100vh-200px)] flex flex-col items-center justify-center text-slate-400 hover:text-brand-600 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl">
                  <Plus className="h-8 w-8 mb-2" />
                  <span className="text-sm font-medium">Nova etapa</span>
                  <span className="text-xs text-slate-500">Personalize seu pipeline</span>
                </Button>
              </div>
            </div>
          </SortableContext>
        </DndContext>
      </div>
      
      {/* Lead Detail Modal */}
      {selectedLeadId && (
        <LeadDetailModal
          lead={leads.find(l => l.id === selectedLeadId)!}
          onClose={() => setSelectedLead(null)}
          onUpdate={handleLeadUpdated}
          onDelete={handleLeadDeleted}
        />
      )}
      
      {/* Add/Edit Lead Form Modal */}
      {(isAddingLead || selectedLeadId) && (
        <LeadForm
          lead={selectedLeadId ? leads.find(l => l.id === selectedLeadId) : null}
          onClose={() => { setIsAddingLead(false); setSelectedLead(null); }}
          onSubmit={selectedLeadId ? handleLeadUpdated : handleLeadCreated}
        />
      )}
    </div>
  );
}