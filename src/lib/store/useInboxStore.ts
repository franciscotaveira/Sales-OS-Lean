import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { WebhookEvent, WebhookEventType, WebhookStatus } from '@/lib/types';

interface InboxState {
  conversations: Map<string, {
    id: string;
    contactName: string;
    contactPhone: string;
    contactAvatar?: string;
    lastMessage: string;
    lastMessageAt: string;
    unreadCount: number;
    assigneeId?: string;
    assigneeName?: string;
    tags: string[];
    channel: 'WHATSAPP' | 'INSTAGRAM' | 'MESSENGER';
    status: 'OPEN' | 'PENDING' | 'RESOLVED' | 'SPAM';
  }>;
  activeConversationId: string | null;
  filters: {
    status?: 'ALL' | 'OPEN' | 'PENDING' | 'RESOLVED' | 'UNASSIGNED' | 'MINE';
    channel?: 'ALL' | 'WHATSAPP' | 'INSTAGRAM' | 'MESSENGER';
    assigneeId?: string;
    search?: string;
  };
  isLoading: boolean;
  error: string | null;
  optimisticMessages: Map<string, Array<{
    id: string;
    conversationId: string;
    content: string;
    type: 'text' | 'image' | 'document' | 'template' | 'audio' | 'location' | 'contact';
    direction: 'inbound' | 'outbound';
    status: 'sending' | 'sent' | 'delivered' | 'read' | 'failed';
    timestamp: string;
    mediaUrl?: string;
    templateName?: string;
  }>>;
  setConversations: (conversations: InboxState['conversations']) => void;
  upsertConversation: (conversation: InboxState['conversations'] extends Map<string, infer V> ? V : never) => void;
  updateConversation: (id: string, data: Partial<InboxState['conversations'] extends Map<string, infer V> ? V : never>) => void;
  removeConversation: (id: string) => void;
  setActiveConversation: (id: string | null) => void;
  markAsRead: (id: string) => void;
  addOptimisticMessage: (conversationId: string, message: InboxState['optimisticMessages'] extends Map<string, Array<infer M>> ? M : never) => void;
  updateOptimisticMessage: (conversationId: string, messageId: string, data: Partial<InboxState['optimisticMessages'] extends Map<string, Array<infer M>> ? M : never>) => void;
  confirmMessage: (conversationId: string, tempId: string, realId: string) => void;
  setFilters: (filters: Partial<InboxState['filters']>) => void;
  resetFilters: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  addWebhookEvent: (event: WebhookEvent) => void;
}

const defaultInboxFilters = {
  status: 'ALL' as const,
  channel: 'ALL' as const,
};

export const useInboxStore = create<InboxState>()(
  persist(
    (set, get) => ({
      conversations: new Map(),
      activeConversationId: null,
      filters: defaultInboxFilters,
      isLoading: false,
      error: null,
      optimisticMessages: new Map(),
      
      setConversations: (conversations) => set({ conversations }),
      
      upsertConversation: (conversation) =>
        set((state) => {
          const newMap = new Map(state.conversations);
          newMap.set(conversation.id, conversation);
          return { conversations: newMap };
        }),
      
      updateConversation: (id, data) =>
        set((state) => {
          const existing = state.conversations.get(id);
          if (!existing) return state;
          const newMap = new Map(state.conversations);
          newMap.set(id, { ...existing, ...data });
          return { conversations: newMap };
        }),
      
      removeConversation: (id) =>
        set((state) => {
          const newMap = new Map(state.conversations);
          newMap.delete(id);
          return { conversations: newMap };
        }),
      
      setActiveConversation: (id) => set({ activeConversationId: id }),
      
      markAsRead: (id) =>
        set((state) => {
          const existing = state.conversations.get(id);
          if (!existing || existing.unreadCount === 0) return state;
          const newMap = new Map(state.conversations);
          newMap.set(id, { ...existing, unreadCount: 0 });
          return { conversations: newMap };
        }),
      
      addOptimisticMessage: (conversationId, message) =>
        set((state) => {
          const newMap = new Map(state.optimisticMessages);
          const existing = newMap.get(conversationId) || [];
          newMap.set(conversationId, [...existing, message]);
          
          // Also update conversation last message
          const conv = state.conversations.get(conversationId);
          if (conv) {
            const convMap = new Map(state.conversations);
            convMap.set(conversationId, {
              ...conv,
              lastMessage: message.content,
              lastMessageAt: message.timestamp,
              unreadCount: message.direction === 'inbound' ? conv.unreadCount + 1 : conv.unreadCount,
            });
            return { optimisticMessages: newMap, conversations: convMap };
          }
          return { optimisticMessages: newMap };
        }),
      
      updateOptimisticMessage: (conversationId, messageId, data) =>
        set((state) => {
          const existing = state.optimisticMessages.get(conversationId);
          if (!existing) return state;
          const newMap = new Map(state.optimisticMessages);
          newMap.set(
            conversationId,
            existing.map((m) => (m.id === messageId ? { ...m, ...data } : m))
          );
          return { optimisticMessages: newMap };
        }),
      
      confirmMessage: (conversationId, tempId, realId) =>
        set((state) => {
          const existing = state.optimisticMessages.get(conversationId);
          if (!existing) return state;
          const newMap = new Map(state.optimisticMessages);
          newMap.set(
            conversationId,
            existing.map((m) => (m.id === tempId ? { ...m, id: realId, status: 'sent' as const } : m))
          );
          return { optimisticMessages: newMap };
        }),
      
      setFilters: (filters) =>
        set((state) => ({
          filters: { ...state.filters, ...filters },
        })),
      
      resetFilters: () => set({ filters: defaultInboxFilters }),
      
      setLoading: (loading) => set({ isLoading: loading }),
      
      setError: (error) => set({ error }),
      
      addWebhookEvent: (event) =>
        set((state) => {
          // Process webhook event and update conversation
          const payload = event.payload;
          const meta = event.meta;
          
          if (event.type === 'MESSAGE_RECEIVED' && payload.messages?.[0]) {
            const msg = payload.messages[0];
            const from = msg.from;
            const convId = `conv_${from}`;
            
            const existing = state.conversations.get(convId);
            const newMap = new Map(state.conversations);
            newMap.set(convId, {
              id: convId,
              contactName: payload.contacts?.[0]?.profile?.name || `Contato ${from.slice(-4)}`,
              contactPhone: from,
              lastMessage: msg.text?.body || getMessagePreview(msg),
              lastMessageAt: new Date(parseInt(msg.timestamp) * 1000).toISOString(),
              unreadCount: (existing?.unreadCount || 0) + 1,
              assigneeId: existing?.assigneeId,
              assigneeName: existing?.assigneeName,
              tags: existing?.tags || [],
              channel: 'WHATSAPP',
              status: existing?.status || 'OPEN',
            });
            return { conversations: newMap };
          }
          
          return state;
        }),
    }),
    {
      name: 'inbox-storage',
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({
        filters: state.filters,
        activeConversationId: state.activeConversationId,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.conversations = new Map(Object.entries(state.conversations as Record<string, any>));
          state.optimisticMessages = new Map(Object.entries(state.optimisticMessages as Record<string, any>));
        }
      },
    }
  )
);

function getMessagePreview(msg: any): string {
  if (msg.image) return '📷 Imagem';
  if (msg.document) return '📄 Documento';
  if (msg.audio) return '🎵 Áudio';
  if (msg.video) return '🎥 Vídeo';
  if (msg.location) return '📍 Localização';
  if (msg.contacts) return '👤 Contato';
  if (msg.template) return `📋 Template: ${msg.template.name}`;
  return 'Mensagem';
}
