'use client';

import { formatRelativeTime, formatPhone, formatTime, cn } from '@/lib/utils/helpers';
import { Avatar, AvatarGroup } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ScrollArea } from '@/components/ui/ScrollArea';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/Tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/Dialog';
import { Textarea } from '@/components/ui/Textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Separator } from '@/components/ui/Separator';
import { Label } from '@/components/ui/Label';
import { Search, MessageSquare, Send, Paperclip, Mic, Smile, MoreVertical, Check, CheckCheck, Clock, Bell, Flag, Archive, Trash2, UserPlus, Phone, Video, MapPin, Image, FileText, Star, Calendar } from 'lucide-react';
import { useState, useMemo, useRef, useEffect } from 'react';
import type { Lead } from '@/lib/types';

type ConversationChannel = 'WHATSAPP' | 'INSTAGRAM' | 'MESSENGER';

const MOCK_CONVERSATIONS: Array<{
  id: string; contactName: string; contactPhone: string; contactAvatar: string | null; lastMessage: string; lastMessageAt: string;
  unreadCount: number; assigneeId: string; assigneeName: string; tags: string[]; channel: ConversationChannel; status: 'OPEN' | 'PENDING' | 'RESOLVED';
  messages: Array<{ id: string; content: string; type: string; direction: 'inbound' | 'outbound'; status: 'read' | 'delivered'; timestamp: string }>;
}> = [
  {
    id: 'conv_1',
    contactName: 'Maria Silva',
    contactPhone: '+5549999999999',
    contactAvatar: null,
    lastMessage: 'Perfeito! Amanhã às 14h30 então. Me manda a confirmação no WhatsApp.',
    lastMessageAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    unreadCount: 2,
    assigneeId: 'user_1',
    assigneeName: 'Ana',
    tags: ['Agendado', 'Premium'],
    channel: 'WHATSAPP' as const,
    status: 'OPEN' as const,
    messages: [
      { id: 'msg_1', content: 'Olá Maria! Tudo bem? Vi que você se interessou pelo nosso lava-a-vapor.', type: 'text', direction: 'outbound', status: 'read', timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() },
      { id: 'msg_2', content: 'Oi! Tudo bem. Sim, vi o anúncio no Instagram. Quanto custa?', type: 'text', direction: 'inbound', status: 'read', timestamp: new Date(Date.now() - 115 * 60 * 1000).toISOString() },
      { id: 'msg_3', content: 'Temos 3 pacotes: Express R$ 80 (externa + aspiração), Premium R$ 120 (+ hidratação couro + motor), Luxo R$ 160 (+ polimento + vitrificação). Qual te interessa?', type: 'text', direction: 'outbound', status: 'read', timestamp: new Date(Date.now() - 110 * 60 * 1000).toISOString() },
      { id: 'msg_4', content: 'O Premium parece bom, meu banco de couro tá precisando. Tem horário amanhã?', type: 'text', direction: 'inbound', status: 'read', timestamp: new Date(Date.now() - 105 * 60 * 1000).toISOString() },
      { id: 'msg_5', content: 'Temos amanhã às 14h30 ou 16h. Qual prefere?', type: 'text', direction: 'outbound', status: 'read', timestamp: new Date(Date.now() - 100 * 60 * 1000).toISOString() },
      { id: 'msg_6', content: '14h30 tá perfeito!', type: 'text', direction: 'inbound', status: 'read', timestamp: new Date(Date.now() - 95 * 60 * 1000).toISOString() },
      { id: 'msg_7', content: 'Perfeito! Amanhã às 14h30 então. Me manda a confirmação no WhatsApp.', type: 'text', direction: 'inbound', status: 'delivered', timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString() },
    ],
  },
  {
    id: 'conv_2',
    contactName: 'João Santos',
    contactPhone: '+5549888888888',
    contactAvatar: null,
    lastMessage: 'Beleza, tchau.',
    lastMessageAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    unreadCount: 0,
    assigneeId: 'user_1',
    assigneeName: 'Ana',
    tags: ['Instagram', 'Express', 'Desconto'],
    channel: 'WHATSAPP' as const,
    status: 'PENDING' as const,
    messages: [
      { id: 'msg_8', content: 'Alô, vi o anúncio de vocês no Instagram. Quanto custa a lavagem?', type: 'text', direction: 'inbound', status: 'read', timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString() },
      { id: 'msg_9', content: 'Temos três pacotes: Express 80, Premium 120, Luxo 160.', type: 'text', direction: 'outbound', status: 'read', timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000 + 60 * 1000).toISOString() },
      { id: 'msg_10', content: 'O Express é só por fora?', type: 'text', direction: 'inbound', status: 'read', timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000 + 2 * 60 * 1000).toISOString() },
      { id: 'msg_11', content: 'Externa, aspiração interna, painel e vidros. 30 min.', type: 'text', direction: 'outbound', status: 'read', timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000 + 3 * 60 * 1000).toISOString() },
      { id: 'msg_12', content: 'Hmm... 80 reais... É caro hein.', type: 'text', direction: 'inbound', status: 'read', timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000 + 4 * 60 * 1000).toISOString() },
      { id: 'msg_13', content: 'Entendo. A diferença é que usamos vapor ecológico, gasta 300ml de água contra 300 litros da lavagem comum. E higieniza bactérias e ácaros.', type: 'text', direction: 'outbound', status: 'read', timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000 + 5 * 60 * 1000).toISOString() },
      { id: 'msg_14', content: 'Ah, é ecológico? Legal. Mas 80 ainda tá pesado.', type: 'text', direction: 'inbound', status: 'read', timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000 + 6 * 60 * 1000).toISOString() },
      { id: 'msg_15', content: 'O valor reflete a tecnologia e o cuidado. Mas posso ver se tem alguma promoção ativa...', type: 'text', direction: 'outbound', status: 'read', timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000 + 7 * 60 * 1000).toISOString() },
      { id: 'msg_16', content: 'Se tiver desconto eu topo. Me manda no WhatsApp.', type: 'text', direction: 'inbound', status: 'read', timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000 + 8 * 60 * 1000).toISOString() },
      { id: 'msg_17', content: 'Combinado, vou mandar o link com desconto de 10% pra primeira vez.', type: 'text', direction: 'outbound', status: 'read', timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000 + 9 * 60 * 1000).toISOString() },
      { id: 'msg_18', content: 'Beleza, tchau.', type: 'text', direction: 'inbound', status: 'read', timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000 + 10 * 60 * 1000).toISOString() },
    ],
  },
  {
    id: 'conv_3',
    contactName: 'Carla Oliveira',
    contactPhone: '+5549777777777',
    contactAvatar: null,
    lastMessage: 'Tá bom, tchau.',
    lastMessageAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    unreadCount: 0,
    assigneeId: 'user_2',
    assigneeName: 'Bruno',
    tags: ['Perdido', 'Concorrente'],
    channel: 'WHATSAPP' as const,
    status: 'RESOLVED' as const,
    messages: [],
  },
];

const QUICK_REPLIES = [
  { shortcut: '/preco', text: 'Temos 3 pacotes: Express R$ 80 | Premium R$ 120 | Luxo R$ 160. Qual te interessa?' },
  { shortcut: '/agendar', text: 'Temos horários amanhã às 14h30 e 16h. Qual prefere?' },
  { shortcut: '/endereco', text: 'Atendemos no Salão Beleza & Cia, Rua XV de Novembro, 1234 - Centro, Chapecó. Seg-Sex 8h-19h, Sáb 8h-16h.' },
  { shortcut: '/pagamento', text: 'Aceitamos Pix, cartão débito/crédito e dinheiro. Pagamento no local após o serviço.' },
  { shortcut: '/eco', text: 'Nosso vapor usa 300ml de água (vs 300L convencional), remove bactérias/ácaros e não usa produtos químicos agressivos. 🌿' },
  { shortcut: '/cancelar', text: 'Sem problemas! Avisa com 2h de antecedência que remarcamos sem custo. 😊' },
];

const TEMPLATES = [
  { id: 'tpl_1', name: 'agendamento_confirmado', category: 'UTILITY', variables: ['nome', 'servico', 'data', 'hora', 'valor'] },
  { id: 'tpl_2', name: 'lembrete_2h', category: 'UTILITY', variables: ['nome', 'servico', 'hora'] },
  { id: 'tpl_3', name: 'carro_pronto', category: 'UTILITY', variables: ['nome', 'servico', 'valor'] },
  { id: 'tpl_4', name: 'pos_venda_nps', category: 'UTILITY', variables: ['nome', 'servico'] },
];

export default function InboxPage() {
  const [activeTab, setActiveTab] = useState<'all' | 'mine' | 'unread' | 'pending'>('all');
  const [selectedConversation, setSelectedConversation] = useState<typeof MOCK_CONVERSATIONS[0] | null>(MOCK_CONVERSATIONS[0]);
  const [searchQuery, setSearchQuery] = useState('');
  const [messageText, setMessageText] = useState('');
  const [showQuickReplies, setShowQuickReplies] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [selectedConversation, messageText]);
  
  const filteredConversations = useMemo(() => {
    let conversations = [...MOCK_CONVERSATIONS];
    
    if (activeTab === 'mine') {
      conversations = conversations.filter(c => c.assigneeId === 'user_1');
    } else if (activeTab === 'unread') {
      conversations = conversations.filter(c => c.unreadCount > 0);
    } else if (activeTab === 'pending') {
      conversations = conversations.filter(c => c.status === 'PENDING');
    }
    
    if (searchQuery) {
      conversations = conversations.filter(c => 
        c.contactName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.contactPhone.includes(searchQuery.replace(/\D/g, ''))
      );
    }
    
    return conversations.sort((a, b) => 
      new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime()
    );
  }, [activeTab, searchQuery]);
  
  const totalUnread = MOCK_CONVERSATIONS.reduce((sum, c) => sum + c.unreadCount, 0);
  
  const handleSendMessage = () => {
    if (!messageText.trim() || !selectedConversation) return;
    
    const newMessage = {
      id: `msg_${Date.now()}`,
      content: messageText,
      type: 'text' as const,
      direction: 'outbound' as const,
      status: 'sending' as const,
      timestamp: new Date().toISOString(),
    };
    
    // In real app, this would go through the store/webhook
    setMessageText('');
    setShowQuickReplies(false);
    setShowTemplates(false);
  };
  
  const handleQuickReply = (reply: typeof QUICK_REPLIES[0]) => {
    setMessageText(reply.text);
    handleSendMessage();
  };
  
  const handleTemplateSelect = (template: typeof TEMPLATES[0]) => {
    // In real app, this would open a modal to fill variables
    setMessageText(`[Template: ${template.name}]`);
    setShowTemplates(false);
  };
  
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'sending': return <Clock className="h-4 w-4 text-slate-400" />;
      case 'sent': return <Check className="h-4 w-4 text-slate-400" />;
      case 'delivered': return <CheckCheck className="h-4 w-4 text-slate-400" />;
      case 'read': return <CheckCheck className="h-4 w-4 text-blue-500" />;
      default: return <Clock className="h-4 w-4 text-slate-400" />;
    }
  };
  
  return (
    <div className="h-[calc(100vh-80px)] flex flex-col">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-card border-b border-border">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50">Inbox</h1>
          <p className="text-sm text-slate-500">{totalUnread} não lidas • {MOCK_CONVERSATIONS.length} conversas</p>
        </div>
        
        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative w-64">
            <Input
              placeholder="Buscar conversas..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              leftIcon={<Search className="h-4 w-4" />}
            />
          </div>
          <Button variant="outline" size="sm"><Phone className="h-4 w-4 mr-2" />Ligação</Button>
          <Button variant="brand" size="sm"><MessageSquare className="h-4 w-4 mr-2" />Nova Conversa</Button>
        </div>
      </div>
      
      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as typeof activeTab)} className="px-4 border-b border-border">
        <TabsList className="grid w-full grid-cols-4 bg-transparent p-0">
          <TabsTrigger value="all">Todas <Badge variant="secondary" className="ml-1">{MOCK_CONVERSATIONS.length}</Badge></TabsTrigger>
          <TabsTrigger value="mine">Minhas <Badge variant="secondary" className="ml-1">{MOCK_CONVERSATIONS.filter(c => c.assigneeId === 'user_1').length}</Badge></TabsTrigger>
          <TabsTrigger value="unread">Não lidas <Badge variant="warning" className="ml-1">{totalUnread}</Badge></TabsTrigger>
          <TabsTrigger value="pending">Pendentes <Badge variant="secondary" className="ml-1">{MOCK_CONVERSATIONS.filter(c => c.status === 'PENDING').length}</Badge></TabsTrigger>
        </TabsList>
      </Tabs>
      
      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Conversation List */}
        <div className="w-96 flex-shrink-0 border-r border-border bg-card flex flex-col">
          <div className="p-3 border-b border-border">
            <Input
              placeholder="Filtrar conversas..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              leftIcon={<Search className="h-4 w-4" />}
              className="text-sm"
            />
          </div>
          
          <ScrollArea className="flex-1">
            <div className="p-2 space-y-1">
              {filteredConversations.length === 0 ? (
                <div className="py-8 text-center text-slate-500">
                  <MessageSquare className="h-12 w-12 mx-auto mb-2 opacity-30" />
                  <p className="text-sm">Nenhuma conversa</p>
                </div>
              ) : (
                filteredConversations.map((conv) => (
                  <button
                    key={conv.id}
                    onClick={() => setSelectedConversation(conv)}
                    className={cn(
                      'w-full p-3 rounded-lg text-left transition-colors',
                      'hover:bg-slate-100 dark:hover:bg-slate-800/50',
                      selectedConversation?.id === conv.id 
                        ? 'bg-brand-50 dark:bg-brand-900/20 ring-1 ring-brand-500/50' 
                        : ''
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <Avatar name={conv.contactName} size="md" status="online" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <p className={cn('font-medium truncate', conv.unreadCount > 0 && 'font-bold')}>
                            {conv.contactName}
                          </p>
                          {conv.unreadCount > 0 && (
                            <Badge variant="success" size="sm" className="h-5 px-1.5">{conv.unreadCount}</Badge>
                          )}
                        </div>
                        <p className="text-sm text-slate-500 truncate mt-0.5">{conv.lastMessage}</p>
                        <div className="flex items-center justify-between mt-1">
                          <span className="text-xs text-slate-400">{formatRelativeTime(conv.lastMessageAt)}</span>
                          <div className="flex items-center gap-1">
                            {conv.assigneeName && (
                              <Badge variant="secondary" size="sm" className="h-4 px-1.5 text-[10px]">
                                {conv.assigneeName}
                              </Badge>
                            )}
                            <span className={cn(
                              'h-1.5 w-1.5 rounded-full',
                              conv.channel === 'WHATSAPP' && 'bg-green-500',
                              conv.channel === 'INSTAGRAM' && 'bg-pink-500',
                              conv.channel === 'MESSENGER' && 'bg-blue-500'
                            )} />
                          </div>
                        </div>
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          </ScrollArea>
        </div>
        
        {/* Message Thread */}
        <div className="flex-1 flex flex-col min-w-0">
          {selectedConversation ? (
            <>
              {/* Conversation Header */}
              <div className="flex items-center justify-between p-4 border-b border-border bg-card">
                <div className="flex items-center gap-3">
                  <Avatar name={selectedConversation.contactName} size="lg" />
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-slate-50">{selectedConversation.contactName}</p>
                    <p className="text-sm text-slate-500">{formatPhone(selectedConversation.contactPhone)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={selectedConversation.status === 'OPEN' ? 'success' : selectedConversation.status === 'PENDING' ? 'warning' : 'secondary'} size="sm">
                    {selectedConversation.status}
                  </Badge>
                  <Badge variant="secondary" size="sm" className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300">
                    WhatsApp
                  </Badge>
                  <Button variant="ghost" size="icon"><Phone className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="icon"><Video className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="icon"><MoreVertical className="h-4 w-4" /></Button>
                </div>
              </div>
              
              {/* Messages */}
              <ScrollArea className="flex-1 overflow-y-auto p-4 space-y-4">
                {selectedConversation.messages.map((msg, i) => (
                  <div
                    key={msg.id}
                    className={cn(
                      'flex gap-2 max-w-[70%] animate-in fade-in-0 slide-in-from-bottom-2',
                      msg.direction === 'outbound' ? 'ml-auto flex-row-reverse' : ''
                    )}
                  >
                    {msg.direction === 'inbound' && (
                      <Avatar name={selectedConversation.contactName} size="sm" className="flex-shrink-0 mt-1" />
                    )}
                    <div className={cn(
                      'flex flex-col gap-1',
                      msg.direction === 'outbound' ? 'items-end' : 'items-start'
                    )}>
                      <div className={cn(
                        'px-4 py-2 rounded-2xl max-w-full',
                        msg.direction === 'outbound' 
                          ? 'bg-brand-600 text-white rounded-tr-sm' 
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-tl-sm'
                      )}>
                        <p className="whitespace-pre-wrap">{msg.content}</p>
                      </div>
                      <div className="flex items-center gap-1 text-[10px] text-slate-400 mt-0.5 px-1">
                        <span>{formatTime(msg.timestamp)}</span>
                        {msg.direction === 'outbound' && getStatusIcon(msg.status)}
                      </div>
                    </div>
                    {msg.direction === 'outbound' && (
                      <Avatar name="Eu" size="sm" className="flex-shrink-0 mt-1" />
                    )}
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </ScrollArea>
              
              {/* Composer */}
              <div className="p-4 border-t border-border bg-card">
                <div className="flex items-end gap-2">
                  <div className="relative flex-1">
                    {showQuickReplies && (
                      <div className="absolute bottom-full left-0 right-0 mb-2 p-2 bg-card border border-border rounded-lg shadow-lg z-10 max-h-60 overflow-y-auto">
                        {QUICK_REPLIES.map((reply) => (
                          <button
                            key={reply.shortcut}
                            onClick={() => handleQuickReply(reply)}
                            className="w-full text-left p-2 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-sm"
                          >
                            <div className="font-mono text-xs text-brand-600 mb-0.5">{reply.shortcut}</div>
                            <div className="text-slate-600 dark:text-slate-400 truncate">{reply.text}</div>
                          </button>
                        ))}
                      </div>
                    )}
                    {showTemplates && (
                      <div className="absolute bottom-full left-0 right-0 mb-2 p-2 bg-card border border-border rounded-lg shadow-lg z-10">
                        <p className="text-xs font-medium text-slate-500 mb-2">Templates</p>
                        {TEMPLATES.map((tpl) => (
                          <button
                            key={tpl.id}
                            onClick={() => handleTemplateSelect(tpl)}
                            className="w-full text-left p-2 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-sm flex items-center justify-between"
                          >
                            <span>{tpl.name}</span>
                            <Badge variant="success" size="sm" className="h-4 px-1.5 text-[10px]">{tpl.category}</Badge>
                          </button>
                        ))}
                      </div>
                    )}
                    <Textarea
                      value={messageText}
                      onChange={(e) => setMessageText(e.target.value)}
                      placeholder="Digite uma mensagem... (/) para respostas rápidas"
                      rows={1}
                      maxRows={5}
                      className="pr-12"
                      onKeyDown={(e) => {
                        if (e.key === '/' && messageText === '') {
                          e.preventDefault();
                          setShowQuickReplies(true);
                        }
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSendMessage();
                        }
                      }}
                      onBlur={() => setTimeout(() => { setShowQuickReplies(false); setShowTemplates(false); }, 200)}
                    />
                    <div className="absolute bottom-2 right-2 flex items-center gap-1">
                      <Button variant="ghost" size="icon" onClick={() => setShowQuickReplies(!showQuickReplies)}>
                        <MessageSquare className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => setShowTemplates(!showTemplates)}>
                        <FileText className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon"><Paperclip className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon"><Image className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon"><MapPin className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon"><Mic className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon"><Smile className="h-4 w-4" /></Button>
                    <Button variant="brand" size="icon" onClick={handleSendMessage} disabled={!messageText.trim()}>
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-slate-500">
              <div className="text-center">
                <MessageSquare className="h-16 w-16 mx-auto mb-4 opacity-30" />
                <p className="text-lg font-medium">Selecione uma conversa</p>
                <p className="text-sm mt-1">Ou inicie uma nova conversa</p>
              </div>
            </div>
          )}
        </div>
        
        {/* Contact Sidebar */}
        <div className="w-80 flex-shrink-0 border-l border-border bg-slate-50/50 dark:bg-slate-900/50 hidden lg:block">
          {selectedConversation && (
            <div className="h-full overflow-y-auto p-4 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    Info do Contato
                    <Badge variant="secondary" size="sm">{selectedConversation.channel}</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-3">
                    <Avatar name={selectedConversation.contactName} size="lg" />
                    <div>
                      <p className="font-semibold">{selectedConversation.contactName}</p>
                      <p className="text-sm text-slate-500">{formatPhone(selectedConversation.contactPhone)}</p>
                    </div>
                  </div>
                  <Separator />
                  <div className="space-y-2">
                    {selectedConversation.tags.map((tag) => (
                      <Badge key={tag} variant="secondary" className="w-full justify-start">{tag}</Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle>Ações Rápidas</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Button variant="outline" className="w-full justify-start gap-2"><Phone className="h-4 w-4" />Ligar</Button>
                  <Button variant="outline" className="w-full justify-start gap-2"><Calendar className="h-4 w-4" />Agendar</Button>
                  <Button variant="outline" className="w-full justify-start gap-2"><FileText className="h-4 w-4" />Enviar Template</Button>
                  <Button variant="outline" className="w-full justify-start gap-2"><UserPlus className="h-4 w-4" />Criar Lead</Button>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle>Notas Internas</CardTitle>
                </CardHeader>
                <CardContent>
                  <Textarea placeholder="Anotações que só a equipe vê..." rows={3} className="text-sm" />
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
