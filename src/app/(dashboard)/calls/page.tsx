'use client';

import { formatDate, formatDateTime, formatDuration, formatPhone, formatRelativeTime, formatTime, cn } from '@/lib/utils/helpers';
import { Badge, callStatusBadges } from '@/components/ui/Badge';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table';
import { Avatar } from '@/components/ui/Avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/Dialog';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/Tabs';
import { ScrollArea } from '@/components/ui/ScrollArea';
import { Download, Filter, Play, Pause, Volume2, VolumeX, Search, RefreshCw } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import type { Call, CallFilters, CallStatus, CallAnalysis } from '@/lib/types';

const STATUS_CONFIG: Record<CallStatus, { variant: 'success' | 'destructive' | 'warning' | 'secondary'; label: string }> = {
  CONCLUIDA: { variant: 'success', label: 'Concluída' },
  PERDIDA: { variant: 'destructive', label: 'Perdida' },
  OCUPADO: { variant: 'warning', label: 'Ocupado' },
  NAO_ATENDIDA: { variant: 'secondary', label: 'Não atendida' },
};

const MOCK_CALLS: Call[] = [
  {
    id: 'call_1',
    leadId: 'lead_1',
    clienteNome: 'Maria Silva',
    clienteTelefone: '+5549999999999',
    dataHora: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    duracao: 323,
    tipo: 'SAIDA',
    status: 'CONCLUIDA',
    recordingUrl: 'https://example.com/recording_1.mp4',
    transcricao: 'Vendedor: Olá Maria, tudo bem? Aqui é do Lava-a-Vapor Eco...\nCliente: Oi, tudo bem. Recebi a mensagem de vocês...\nVendedor: Exatamente! Temos três pacotes...\nCliente: O Express é só lavagem externa?\nVendedor: Sim, externa, aspiração, painel e vidros. 30 minutinhos.\nCliente: E o Premium?\nVendedor: Premium inclui hidratação de couro, motor e pneus. 50 minutos por 120.\nCliente: Ah, legal. O couro do meu banco tá precisando...\nVendedor: Perfeito! Quer agendar o Premium pra quando?\nCliente: Amanhã de tarde, depois das 14h.\nVendedor: Amanhã às 14h30 tá bom?\nCliente: Pode ser. Confirma lá no WhatsApp.\nVendedor: Combinado! Vou mandar a confirmação agora.',
    analise: {
      resumo: 'Cliente Maria Silva demonstrou interesse no pacote Premium (R$ 120) para hidratação de couro. Agendou para amanhã às 14h30. Vendedor conduziu bem a venda, apresentou opções e fechou agendamento.',
      clienteInteressado: true,
      objecoes: [],
      proximosPassos: ['agendar'],
      score: 9,
      coachingDica: 'Excelente condução! O vendedor identificou a necessidade (couro) e direcionou para o pacote ideal. Manteve tom consultivo e fechou o agendamento naturalmente.',
      palavrasChave: ['premium', 'couro', 'agendamento', '14h30'],
      analyzedAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
    },
    vendedorId: 'user_1',
    vendedor: { id: 'user_1', name: 'Ana', email: 'ana@lava.com', image: null, role: 'VENDEDOR' },
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'call_2',
    leadId: 'lead_2',
    clienteNome: 'João Santos',
    clienteTelefone: '+5549888888888',
    dataHora: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    duracao: 187,
    tipo: 'ENTRADA',
    status: 'CONCLUIDA',
    recordingUrl: 'https://example.com/recording_2.mp4',
    transcricao: 'Cliente: Alô, vi o anúncio de vocês no Instagram. Quanto custa a lavagem?\nVendedor: Temos três pacotes: Express 80, Premium 120, Luxo 160.\nCliente: O Express é só por fora?\nVendedor: Externa, aspiração interna, painel e vidros. 30 min.\nCliente: Hmm... 80 reais... É caro hein.\nVendedor: Entendo. A diferença é que usamos vapor ecológico, gasta 300ml de água contra 300 litros da lavagem comum. E higieniza bactérias e ácaros.\nCliente: Ah, é ecológico? Legal. Mas 80 ainda tá pesado.\nVendedor: O valor reflete a tecnologia e o cuidado. Mas posso ver se tem alguma promoção ativa...\nCliente: Se tiver desconto eu topo. Me manda no WhatsApp.\nVendedor: Combinado, vou mandar o link com desconto de 10% pra primeira vez.\nCliente: Beleza, tchau.\nVendedor: Tchau!',
    analise: {
      resumo: 'Lead João Santos entrou via Instagram Ads. Questionou preço do Express (R$ 80), vendeu o valor ecológico/higienização. Cliente pediu desconto, vendedor ofereceu 10% primeira vez e vai mandar link no WhatsApp.',
      clienteInteressado: true,
      objecoes: ['preco'],
      proximosPassos: ['mandar_foto'],
      score: 6,
      coachingDica: 'Bom trabalho contornando a objeção de preço com o argumento ecológico. Na próxima, tente ancorar no Premium primeiro ("a maioria escolhe o Premium por causa do couro") antes de descer pro Express.',
      palavrasChave: ['express', 'preco', 'desconto', 'eco', 'instagram'],
      analyzedAt: new Date(Date.now() - 23 * 60 * 60 * 1000).toISOString(),
    },
    vendedorId: 'user_1',
    vendedor: { id: 'user_1', name: 'Ana', email: 'ana@lava.com', image: null, role: 'VENDEDOR' },
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'call_3',
    leadId: 'lead_3',
    clienteNome: 'Carla Oliveira',
    clienteTelefone: '+5549777777777',
    dataHora: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    duracao: 45,
    tipo: 'SAIDA',
    status: 'PERDIDA',
    recordingUrl: 'https://example.com/recording_3.mp4',
    transcricao: 'Vendedor: Oi Carla, tudo bem? Ligação de follow-up do seu orçamento...\nCliente: Oi... olha, acabei fechando com outro lugar.\nVendedor: Ah, que pena. Foi por preço ou prazo?\nCliente: O outro fez por 60 e busca o carro na minha casa.\nVendedor: Entendo. A gente não tem delivery ainda, mas nosso vapor é certificado e higieniza profundamente...\nCliente: É, mas 60 e eles buscam... Fica difícil.\nVendedor: Compreendo. Se mudar de ideia, estamos aqui. Obrigado!\nCliente: Tá bom, tchau.',
    analise: {
      resumo: 'Follow-up com Carla Oliveira. Cliente fechou com concorrente por R$ 60 com delivery (busca em casa). Nosso preço Express R$ 80 sem delivery perdeu competitividade.',
      clienteInteressado: false,
      objecoes: ['preco', 'tempo'],
      proximosPassos: ['perdeu'],
      score: 3,
      coachingDica: 'Perdeu no preço e conveniência (delivery). Registre essa objeção para futuras discussões de precificação e logística. Considere oferecer "busca no salão" como diferencial se não tiver delivery.',
      palavrasChave: ['concorrente', 'delivery', 'preco', '60', 'busca'],
      analyzedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    },
    vendedorId: 'user_2',
    vendedor: { id: 'user_2', name: 'Bruno', email: 'bruno@lava.com', image: null, role: 'VENDEDOR' },
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

export default function CallsPage() {
  const [calls] = useState(MOCK_CALLS);
  const [filters, setFilters] = useState<CallFilters>({});
  const [selectedCall, setSelectedCall] = useState<Call | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  const filteredCalls = useMemo(() => {
    return calls.filter((call) => {
      if (searchQuery && !call.clienteNome.toLowerCase().includes(searchQuery.toLowerCase())
        && !call.clienteTelefone.includes(searchQuery.replace(/\D/g, ''))) {
        return false;
      }
      if (filters.status && call.status !== filters.status) return false;
      if (filters.tipo && call.tipo !== filters.tipo) return false;
      if (filters.vendedorId && call.vendedorId !== filters.vendedorId) return false;
      if (filters.scoreMin !== undefined && (call.analise?.score || 0) < filters.scoreMin) return false;
      if (filters.scoreMax !== undefined && (call.analise?.score || 0) > filters.scoreMax) return false;
      if (filters.temAnalise && !call.analise) return false;
      return true;
    });
  }, [calls, searchQuery, filters]);
  
  const stats = useMemo(() => {
    const total = calls.length;
    const concluidas = calls.filter(c => c.status === 'CONCLUIDA').length;
    const mediaScore = calls.reduce((acc, c) => acc + (c.analise?.score || 0), 0) / total || 0;
    const comAnalise = calls.filter(c => c.analise).length;
    return { total, concluidas, mediaScore: mediaScore.toFixed(1), comAnalise };
  }, [calls]);
  
  return (
    <div className="h-[calc(100vh-80px)] flex flex-col">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-card border-b border-border">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50">Ligações</h1>
          <p className="text-sm text-slate-500">{stats.total} ligações • {stats.concluidas} concluídas • Score médio: {stats.mediaScore}</p>
        </div>
        
        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative w-64">
            <Input
              placeholder="Buscar cliente, telefone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              leftIcon={<Search className="h-4 w-4" />}
            />
          </div>
          
          <Select value={filters.status || ''} onValueChange={(v) => setFilters(prev => ({ ...prev, status: v as CallStatus || undefined }))}>
            <SelectTrigger className="w-[150px]"><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="">Todos</SelectItem>
              {Object.entries(STATUS_CONFIG).map(([key, cfg]) => <SelectItem key={key} value={key}>{cfg.label}</SelectItem>)}
            </SelectContent>
          </Select>
          
          <Select value={filters.tipo || ''} onValueChange={(v) => setFilters(prev => ({ ...prev, tipo: v as 'ENTRADA' | 'SAIDA' || undefined }))}>
            <SelectTrigger className="w-[130px]"><SelectValue placeholder="Tipo" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="">Todos</SelectItem>
              <SelectItem value="ENTRADA">Entrada</SelectItem>
              <SelectItem value="SAIDA">Saída</SelectItem>
            </SelectContent>
          </Select>
          
          <Button variant="outline" size="sm"><RefreshCw className="h-4 w-4 mr-2" />Atualizar</Button>
          <Button variant="outline" size="sm"><Download className="h-4 w-4 mr-2" />Exportar</Button>
        </div>
      </div>
      
      {/* Stats Cards */}
      <div className="px-4 pb-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card padding="sm"><p className="text-xs text-slate-500">Total</p><p className="text-2xl font-bold">{stats.total}</p></Card>
        <Card padding="sm"><p className="text-xs text-slate-500">Concluídas</p><p className="text-2xl font-bold text-emerald-600">{stats.concluidas}</p></Card>
        <Card padding="sm"><p className="text-xs text-slate-500">Score Médio</p><p className="text-2xl font-bold text-brand-600">{stats.mediaScore}/10</p></Card>
        <Card padding="sm"><p className="text-xs text-slate-500">Com Análise IA</p><p className="text-2xl font-bold text-violet-600">{stats.comAnalise}</p></Card>
      </div>
      
      {/* Calls Table */}
      <div className="flex-1 overflow-auto p-4">
        <Card variant="outlined">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Data/Hora</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead className="hidden md:table-cell">Tipo</TableHead>
                <TableHead className="hidden lg:table-cell">Duração</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="hidden lg:table-cell">Score IA</TableHead>
                <TableHead className="w-32">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCalls.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-12 text-slate-500">
                    Nenhuma ligação encontrada
                  </TableCell>
                </TableRow>
              ) : (
                filteredCalls.map((call) => (
                  <TableRow key={call.id} onClick={() => setSelectedCall(call)} className="cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <TableCell className="font-medium whitespace-nowrap">
                      <div>{formatDate(call.dataHora)}</div>
                      <div className="text-sm text-slate-500">{formatTime(call.dataHora)}</div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Avatar name={call.clienteNome} size="sm" />
                        <div>
                          <div className="font-medium">{call.clienteNome}</div>
                          <div className="text-sm text-slate-500">{formatPhone(call.clienteTelefone)}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <Badge variant={call.tipo === 'ENTRADA' ? 'info' : 'default'} size="sm">
                        {call.tipo === 'ENTRADA' ? '📥 Entrada' : '📤 Saída'}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">{formatDuration(call.duracao)}</TableCell>
                    <TableCell>
                      <Badge variant={STATUS_CONFIG[call.status].variant} size="sm">
                        {STATUS_CONFIG[call.status].label}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">
                      {call.analise ? (
                        <Badge variant={call.analise.score >= 7 ? 'success' : call.analise.score >= 4 ? 'warning' : 'destructive'} size="sm">
                          {call.analise.score}/10
                        </Badge>
                      ) : (
                        <span className="text-slate-400 text-sm">—</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); setSelectedCall(call); }}>
                          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                        </Button>
                        {call.recordingUrl && (
                          <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); window.open(call.recordingUrl!, '_blank'); }}>
                            <Volume2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Card>
      </div>
      
      {/* Call Detail Modal */}
      {selectedCall && (
        <CallDetailModal call={selectedCall} onClose={() => setSelectedCall(null)} />
      )}
    </div>
  );
}

function CallDetailModal({ call, onClose }: { call: Call; onClose: () => void }) {
  const [activeTab, setActiveTab] = useState('transcricao');
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);
  
  const statusConfig = STATUS_CONFIG[call.status];
  const hasAnalysis = !!call.analise;
  
  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent size="2xl" className="max-h-[90vh]">
        <DialogHeader className="flex flex-row items-center justify-between pb-4">
          <div className="flex items-center gap-3">
            <Avatar name={call.clienteNome} size="lg" />
            <div>
              <DialogTitle className="text-xl">{call.clienteNome}</DialogTitle>
              <p className="text-sm text-slate-500">{formatPhone(call.clienteTelefone)} • {formatDateTime(call.dataHora)} • {formatDuration(call.duracao)}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={statusConfig.variant}>{statusConfig.label}</Badge>
            <Badge variant={call.tipo === 'ENTRADA' ? 'info' : 'default'} size="sm">
              {call.tipo === 'ENTRADA' ? 'Entrada' : 'Saída'}
            </Badge>
          </div>
        </DialogHeader>
        
        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 overflow-hidden">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="transcricao">Transcrição</TabsTrigger>
            <TabsTrigger value="audio" disabled={!call.recordingUrl}>Áudio</TabsTrigger>
            <TabsTrigger value="analise" disabled={!hasAnalysis}>Análise IA</TabsTrigger>
          </TabsList>
          
          <TabsContent value="transcricao" className="h-[calc(100%-60px)] overflow-y-auto p-4">
            {call.transcricao ? (
              <div className="space-y-4 font-mono text-sm leading-relaxed">
                {call.transcricao.split('\n').map((line, i) => {
                  const isVendedor = line.startsWith('Vendedor:');
                  const isCliente = line.startsWith('Cliente:');
                  return (
                    <p key={i} className={cn(
                      'p-3 rounded-lg',
                      isVendedor ? 'bg-brand-50 dark:bg-brand-900/20 text-brand-900 dark:text-brand-100' :
                      isCliente ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100' :
                      'bg-slate-50 dark:bg-slate-800/50 text-slate-600 dark:text-slate-400'
                    )}>
                      {line}
                    </p>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12 text-slate-500">
                <p>Transcrição não disponível</p>
              </div>
            )}
          </TabsContent>
          
          <TabsContent value="audio" className="h-[calc(100%-60px)] overflow-y-auto p-4">
            {call.recordingUrl ? (
              <div className="space-y-4">
                <div className="bg-slate-100 dark:bg-slate-800 rounded-xl p-6">
                  <audio
                    ref={audioRef}
                    src={call.recordingUrl}
                    onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                    onEnded={() => setAudioPlaying(false)}
                  />
                  <div className="flex items-center gap-4">
                    <Button variant="brand" size="lg" onClick={() => {
                      if (audioPlaying) audioRef.current?.pause();
                      else audioRef.current?.play();
                      setAudioPlaying(!audioPlaying);
                    }}>
                      {audioPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
                    </Button>
                    <div className="flex-1 h-2 bg-slate-200 dark:bg-slate-700 rounded-full relative">
                      <div 
                        className="h-full bg-brand-600 rounded-full transition-all"
                        style={{ width: `${(currentTime / (call.duracao || 1)) * 100}%` }}
                      />
                    </div>
                    <span className="text-sm font-mono text-slate-500 w-16 text-right">
                      {formatDuration(currentTime)} / {formatDuration(call.duracao)}
                    </span>
                    <Button variant="ghost" size="icon" onClick={() => audioRef.current?.pause()}>
                      <VolumeX className="h-5 w-5" />
                    </Button>
                  </div>
                </div>
                <Button variant="outline" onClick={() => window.open(call.recordingUrl!, '_blank')}>
                  Abrir em nova aba
                </Button>
              </div>
            ) : (
              <div className="text-center py-12 text-slate-500">Áudio não disponível</div>
            )}
          </TabsContent>
          
          <TabsContent value="analise" className="h-[calc(100%-60px)] overflow-y-auto p-4">
            {hasAnalysis ? (
              <CallAnalysisCard analysis={call.analise!} />
            ) : (
              <div className="text-center py-12 text-slate-500">Análise não disponível</div>
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

function CallAnalysisCard({ analysis }: { analysis: CallAnalysis }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="font-semibold text-slate-900 dark:text-slate-50">Análise da IA</h4>
        <Badge variant={analysis.score >= 7 ? 'success' : analysis.score >= 4 ? 'warning' : 'destructive'} className="text-lg px-4 py-2">
          Score: {analysis.score}/10
        </Badge>
      </div>
      
      <Card>
        <CardContent className="pt-6 space-y-4">
          <div>
            <p className="text-sm font-medium text-slate-500 mb-1">Resumo</p>
            <p className="text-slate-900 dark:text-slate-50">{analysis.resumo}</p>
          </div>
          
          {analysis.objecoes.length > 0 && (
            <div>
              <p className="text-sm font-medium text-slate-500 mb-2">Objeções</p>
              <div className="flex flex-wrap gap-2">
                {analysis.objecoes.map(o => (
                  <Badge key={o} variant="warning">{o}</Badge>
                ))}
              </div>
            </div>
          )}
          
          <div>
            <p className="text-sm font-medium text-slate-500 mb-2">Próximos Passos</p>
            <div className="flex flex-wrap gap-2">
              {analysis.proximosPassos.map(p => (
                <Badge key={p} variant="info">{p}</Badge>
              ))}
            </div>
          </div>
          
          <div className="bg-brand-50 dark:bg-brand-900/20 rounded-lg p-4 border border-brand-200 dark:border-brand-800">
            <p className="text-sm font-medium text-brand-700 dark:text-brand-300 mb-1 flex items-center gap-1">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" /></svg>
              Dica de Coaching
            </p>
            <p className="text-brand-900 dark:text-brand-100">{analysis.coachingDica}</p>
          </div>
          
          <div className="text-xs text-slate-500">
            Analisado em: {formatDateTime(analysis.analyzedAt)} • Palavras-chave: {analysis.palavrasChave.join(', ')}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
