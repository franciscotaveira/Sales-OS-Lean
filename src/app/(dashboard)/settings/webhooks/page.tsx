'use client';

import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table';
import { ScrollArea } from '@/components/ui/ScrollArea';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/Tabs';
import { RefreshCw, Download, Search, Filter, AlertCircle, CheckCircle, Clock, RotateCcw } from 'lucide-react';
import { useState, useMemo } from 'react';
import { formatRelativeTime, cn } from '@/lib/utils/helpers';
import type { WebhookEvent, WebhookEventType, WebhookStatus } from '@/lib/types';

const MOCK_WEBHOOK_EVENTS: WebhookEvent[] = [
  { id: 'evt_1', type: 'MESSAGE_RECEIVED', payload: { messages: [{ from: '+5549999999999', text: { body: 'Olá, quanto custa?' } }], contacts: [{ profile: { name: 'Maria Silva' } }] }, meta: { phoneNumberId: '123456', wabaId: '789', messageId: 'wamid_1' }, leadId: 'lead_1', receivedAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(), processedAt: new Date(Date.now() - 29 * 60 * 1000).toISOString(), status: 'COMPLETED', retryCount: 0 },
  { id: 'evt_2', type: 'TEMPLATE_SENT', payload: { template: { name: 'agendamento_confirmado' }, to: '+5549999999999' }, meta: { phoneNumberId: '123456', wabaId: '789', messageId: 'wamid_2' }, leadId: 'lead_1', receivedAt: new Date(Date.now() - 29 * 60 * 1000).toISOString(), processedAt: new Date(Date.now() - 29 * 60 * 1000).toISOString(), status: 'COMPLETED', retryCount: 0 },
  { id: 'evt_3', type: 'MESSAGE_DELIVERED', payload: { statuses: [{ id: 'wamid_2', status: 'delivered', timestamp: Math.floor(Date.now() / 1000) - 28 * 60 }] }, meta: { phoneNumberId: '123456', wabaId: '789', messageId: 'wamid_2' }, leadId: 'lead_1', receivedAt: new Date(Date.now() - 28 * 60 * 1000).toISOString(), processedAt: new Date(Date.now() - 28 * 60 * 1000).toISOString(), status: 'COMPLETED', retryCount: 0 },
  { id: 'evt_4', type: 'CALL_ENDED', payload: { call: { id: 'call_1', from: '+5549999999999', duration: 323, status: 'completed' } }, meta: { phoneNumberId: '123456', wabaId: '789', callId: 'call_1' }, leadId: 'lead_1', receivedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), processedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), status: 'COMPLETED', retryCount: 0 },
  { id: 'evt_5', type: 'AGENT_HANDOFF', payload: { from: '+5549888888888', reason: 'SCORE_BAIXO', message: 'Não consegui entender...' }, meta: { phoneNumberId: '123456', wabaId: '789' }, leadId: 'lead_2', receivedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), processedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), status: 'COMPLETED', retryCount: 0 },
  { id: 'evt_6', type: 'LEAD_STAGE_CHANGED', payload: { leadId: 'lead_2', fromStage: 'NOVO', toStage: 'QUALIFICADO' }, meta: { phoneNumberId: '123456', wabaId: '789' }, leadId: 'lead_2', receivedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), processedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), status: 'COMPLETED', retryCount: 0 },
  { id: 'evt_7', type: 'NPS_RECEIVED', payload: { from: '+5549555555555', score: 9, comment: 'Excelente atendimento!' }, meta: { phoneNumberId: '123456', wabaId: '789' }, leadId: 'lead_4', receivedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), processedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), status: 'COMPLETED', retryCount: 0 },
  { id: 'evt_8', type: 'MESSAGE_RECEIVED', payload: { messages: [{ from: '+5549777777777', text: { body: 'Não quero mais' } }] }, meta: { phoneNumberId: '123456', wabaId: '789' }, receivedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), status: 'FAILED', retryCount: 3, error: 'Lead not found in CRM' },
  { id: 'evt_9', type: 'TEMPLATE_READ', payload: { statuses: [{ id: 'wamid_3', status: 'read', timestamp: Math.floor(Date.now() / 1000) - 60 }] }, meta: { phoneNumberId: '123456', wabaId: '789', messageId: 'wamid_3' }, leadId: 'lead_3', receivedAt: new Date(Date.now() - 60 * 1000).toISOString(), processedAt: new Date(Date.now() - 60 * 1000).toISOString(), status: 'COMPLETED', retryCount: 0 },
  { id: 'evt_10', type: 'MESSAGE_SENT', payload: { messages: [{ id: 'wamid_4', to: '+5549666666666', type: 'text' }] }, meta: { phoneNumberId: '123456', wabaId: '789', messageId: 'wamid_4' }, leadId: 'lead_3', receivedAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), processedAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), status: 'COMPLETED', retryCount: 0 },
];

const EVENT_TYPE_CONFIG: Record<WebhookEventType, { icon: React.ReactNode; color: string; label: string }> = {
  MESSAGE_RECEIVED: { icon: <MessageSquare className="h-4 w-4" />, color: 'text-blue-600', label: 'Msg Recebida' },
  MESSAGE_SENT: { icon: <Send className="h-4 w-4" />, color: 'text-emerald-600', label: 'Msg Enviada' },
  MESSAGE_DELIVERED: { icon: <CheckCheck className="h-4 w-4" />, color: 'text-sky-600', label: 'Entregue' },
  MESSAGE_READ: { icon: <Eye className="h-4 w-4" />, color: 'text-violet-600', label: 'Lida' },
  TEMPLATE_SENT: { icon: <FileText className="h-4 w-4" />, color: 'text-amber-600', label: 'Template Enviado' },
  TEMPLATE_DELIVERED: { icon: <CheckCheck className="h-4 w-4" />, color: 'text-sky-600', label: 'Template Entregue' },
  TEMPLATE_READ: { icon: <Eye className="h-4 w-4" />, color: 'text-violet-600', label: 'Template Lido' },
  CALL_STARTED: { icon: <Phone className="h-4 w-4" />, color: 'text-brand-600', label: 'Ligação Iniciada' },
  CALL_ENDED: { icon: <Phone className="h-4 w-4" />, color: 'text-brand-600', label: 'Ligação Finalizada' },
  CALL_RECORDING_READY: { icon: <Volume2 className="h-4 w-4" />, color: 'text-purple-600', label: 'Gravação Pronta' },
  AGENT_HANDOFF: { icon: <Users className="h-4 w-4" />, color: 'text-rose-600', label: 'Handoff Agent' },
  LEAD_STAGE_CHANGED: { icon: <Target className="h-4 w-4" />, color: 'text-violet-600', label: 'Etapa Alterada' },
  NPS_RECEIVED: { icon: <Star className="h-4 w-4" />, color: 'text-emerald-600', label: 'NPS Recebido' },
};

const STATUS_CONFIG: Record<WebhookStatus, { variant: 'success' | 'destructive' | 'warning' | 'secondary'; label: string; icon: React.ReactNode }> = {
  COMPLETED: { variant: 'success', label: 'Processado', icon: <CheckCircle className="h-3.5 w-3.5" /> },
  FAILED: { variant: 'destructive', label: 'Falhou', icon: <AlertCircle className="h-3.5 w-3.5" /> },
  PENDING: { variant: 'warning', label: 'Pendente', icon: <Clock className="h-3.5 w-3.5" /> },
  PROCESSING: { variant: 'secondary', label: 'Processando', icon: <RotateCcw className="h-3.5 w-3.5 animate-spin" /> },
};

import { MessageSquare, Send, CheckCheck, Eye, FileText, Phone, Volume2, Users, Target, Star, AlertCircle, Clock, CheckCircle, RotateCcw } from 'lucide-react';

export default function WebhooksPage() {
  const [events, setEvents] = useState(MOCK_WEBHOOK_EVENTS);
  const [filters, setFilters] = useState<{ type?: WebhookEventType; status?: WebhookStatus; search?: string }>({});
  const [selectedEvent, setSelectedEvent] = useState<WebhookEvent | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      if (filters.type && event.type !== filters.type) return false;
      if (filters.status && event.status !== filters.status) return false;
      if (searchQuery) {
        const search = searchQuery.toLowerCase();
        const payloadStr = JSON.stringify(event.payload).toLowerCase();
        const metaStr = JSON.stringify(event.meta).toLowerCase();
        if (!payloadStr.includes(search) && !metaStr.includes(search) && !event.id.toLowerCase().includes(search)) {
          return false;
        }
      }
      return true;
    }).sort((a, b) => new Date(b.receivedAt).getTime() - new Date(a.receivedAt).getTime());
  }, [events, filters, searchQuery]);
  
  const stats = useMemo(() => {
    const total = events.length;
    const completed = events.filter(e => e.status === 'COMPLETED').length;
    const failed = events.filter(e => e.status === 'FAILED').length;
    const pending = events.filter(e => e.status === 'PENDING' || e.status === 'PROCESSING').length;
    const avgRetries = events.reduce((acc, e) => acc + e.retryCount, 0) / total || 0;
    return { total, completed, failed, pending, avgRetries: avgRetries.toFixed(1) };
  }, [events]);
  
  const handleReprocess = (event: WebhookEvent) => {
    setEvents(prev => prev.map(e => e.id === event.id ? { ...e, status: 'PROCESSING' as WebhookStatus } : e));
    // Simulate reprocessing
    setTimeout(() => {
      setEvents(prev => prev.map(e => e.id === event.id ? { 
        ...e, 
        status: 'COMPLETED' as WebhookStatus, 
        processedAt: new Date().toISOString(),
        retryCount: e.retryCount + 1,
        error: undefined
      } : e));
    }, 1500);
  };
  
  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50">Monitor de Webhooks</h1>
            <p className="text-slate-500 mt-1">Debug e observabilidade dos eventos Meta WhatsApp</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => { /* refresh */ }}><RefreshCw className="h-4 w-4 mr-2" />Atualizar</Button>
            <Button variant="outline"><Download className="h-4 w-4 mr-2" />Exportar</Button>
          </div>
        </div>
        
        {/* Stats Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <Card padding="md"><p className="text-sm text-slate-500">Total Hoje</p><p className="text-2xl font-bold">{stats.total}</p></Card>
          <Card padding="md"><p className="text-sm text-slate-500">Processados</p><p className="text-2xl font-bold text-emerald-600">{stats.completed}</p></Card>
          <Card padding="md"><p className="text-sm text-slate-500">Falhas</p><p className="text-2xl font-bold text-rose-600">{stats.failed}</p></Card>
          <Card padding="md"><p className="text-sm text-slate-500">Pendentes</p><p className="text-2xl font-bold text-amber-600">{stats.pending}</p></Card>
          <Card padding="md"><p className="text-sm text-slate-500">Retentativas Média</p><p className="text-2xl font-bold">{stats.avgRetries}</p></Card>
        </div>
        
        {/* Filters */}
        <Card className="bg-slate-50 dark:bg-slate-800/50">
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative w-full sm:w-64">
                <Input
                  placeholder="Buscar por ID, payload, meta..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  leftIcon={<Search className="h-4 w-4" />}
                />
              </div>
              <Select value={filters.type || ''} onValueChange={(v) => setFilters(prev => ({ ...prev, type: v as WebhookEventType || undefined }))}>
                <SelectTrigger className="w-[180px]"><SelectValue placeholder="Tipo de Evento" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Todos</SelectItem>
                  {Object.keys(EVENT_TYPE_CONFIG).map(key => (
                    <SelectItem key={key} value={key as WebhookEventType}>
                      {EVENT_TYPE_CONFIG[key as WebhookEventType].label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={filters.status || ''} onValueChange={(v) => setFilters(prev => ({ ...prev, status: v as WebhookStatus || undefined }))}>
                <SelectTrigger className="w-[140px]"><SelectValue placeholder="Status" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Todos</SelectItem>
                  <SelectItem value="COMPLETED">Processado</SelectItem>
                  <SelectItem value="FAILED">Falhou</SelectItem>
                  <SelectItem value="PENDING">Pendente</SelectItem>
                  <SelectItem value="PROCESSING">Processando</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" onClick={() => setFilters({})}><Filter className="h-4 w-4 mr-2" />Limpar</Button>
            </div>
          </CardContent>
        </Card>
        
        {/* Events Table */}
        <Card variant="outlined">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-40">Timestamp</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-48">Lead / Contato</TableHead>
                <TableHead className="w-32">Retries</TableHead>
                <TableHead className="w-48">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEvents.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-12 text-slate-500">
                    Nenhum evento encontrado
                  </TableCell>
                </TableRow>
              ) : (
                filteredEvents.map((event) => {
                  const typeConfig = EVENT_TYPE_CONFIG[event.type];
                  const statusConfig = STATUS_CONFIG[event.status];
                  const leadInfo = event.leadId ? `Lead: ${event.leadId}` : 
                    event.payload?.contacts?.[0]?.profile?.name ? `Contato: ${event.payload.contacts[0].profile.name}` :
                    event.payload?.messages?.[0]?.from ? `Tel: ${event.payload.messages[0].from}` : '—';
                  
                  return (
                    <TableRow key={event.id} onClick={() => setSelectedEvent(event)} className="cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50">
                      <TableCell className="font-mono text-sm whitespace-nowrap">
                        {formatRelativeTime(event.receivedAt)}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={cn('gap-1', typeConfig.color)}>
                          <span className={typeConfig.color}>{typeConfig.icon}</span>
                          {typeConfig.label}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={statusConfig.variant} className="gap-1">
                          {statusConfig.icon} {statusConfig.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-slate-600 dark:text-slate-400">{leadInfo}</TableCell>
                      <TableCell>
                        {event.retryCount > 0 ? (
                          <Badge variant={event.retryCount >= 3 ? 'destructive' : 'warning'} size="sm">
                            {event.retryCount}x
                          </Badge>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); setSelectedEvent(event); }}><Eye className="h-4 w-4" /></Button>
                          {event.status === 'FAILED' && (
                            <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); handleReprocess(event); }}><RotateCcw className="h-4 w-4" /></Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </Card>
        
        {/* Event Detail Modal */}
        {selectedEvent && (
          <EventDetailModal event={selectedEvent} onClose={() => setSelectedEvent(null)} onReprocess={handleReprocess} />
        )}
      </div>
    </DashboardLayout>
  );
}

function EventDetailModal({ event, onClose, onReprocess }: { event: WebhookEvent; onClose: () => void; onReprocess: (e: WebhookEvent) => void }) {
  const typeConfig = EVENT_TYPE_CONFIG[event.type];
  const statusConfig = STATUS_CONFIG[event.status];
  
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <Badge variant={typeConfig.color.replace('text-', '') as any} className="gap-1 mb-1">
              {typeConfig.icon} {typeConfig.label}
            </Badge>
            <p className="font-mono text-sm text-slate-500">{event.id}</p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={statusConfig.variant} className="gap-1">{statusConfig.icon} {statusConfig.label}</Badge>
            <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded"><X className="h-5 w-5" /></button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-sm font-medium text-slate-500">Recebido em</p>
              <p className="font-mono">{new Date(event.receivedAt).toLocaleString('pt-BR')}</p>
            </div>
            {event.processedAt && (
              <div>
                <p className="text-sm font-medium text-slate-500">Processado em</p>
                <p className="font-mono">{new Date(event.processedAt).toLocaleString('pt-BR')}</p>
              </div>
            )}
            <div>
              <p className="text-sm font-medium text-slate-500">Phone Number ID</p>
              <p className="font-mono text-sm">{event.meta.phoneNumberId}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">WABA ID</p>
              <p className="font-mono text-sm">{event.meta.wabaId}</p>
            </div>
            {event.meta.messageId && (
              <div>
                <p className="text-sm font-medium text-slate-500">Message ID</p>
                <p className="font-mono text-sm">{event.meta.messageId}</p>
              </div>
            )}
            {event.meta.callId && (
              <div>
                <p className="text-sm font-medium text-slate-500">Call ID</p>
                <p className="font-mono text-sm">{event.meta.callId}</p>
              </div>
            )}
            <div>
              <p className="text-sm font-medium text-slate-500">Tentativas</p>
              <p className="font-mono">{event.retryCount}</p>
            </div>
            {event.error && (
              <div className="sm:col-span-2">
                <p className="text-sm font-medium text-rose-600">Erro</p>
                <p className="text-rose-600 font-mono text-sm">{event.error}</p>
              </div>
            )}
          </div>
          
          <div>
            <p className="text-sm font-medium text-slate-500 mb-2">Payload</p>
            <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto text-xs max-h-96">
              {JSON.stringify(event.payload, null, 2)}
            </pre>
          </div>
          
          <div>
            <p className="text-sm font-medium text-slate-500 mb-2">Meta</p>
            <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto text-xs">
              {JSON.stringify(event.meta, null, 2)}
            </pre>
          </div>
          
          {event.status === 'FAILED' && (
            <div className="flex justify-end gap-2 pt-4 border-t">
              <Button variant="outline" onClick={() => onClose()}>Fechar</Button>
              <Button onClick={() => { onReprocess(event); onClose(); }}>
                <RotateCcw className="h-4 w-4 mr-2" />Reprocessar
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}