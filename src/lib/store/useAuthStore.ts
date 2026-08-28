import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { User, Lead, LeadStage, LeadFilters } from '@/lib/types';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  setAuth: (data: { user: User; accessToken: string; refreshToken: string }) => void;
  updateUser: (user: Partial<User>) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      setAuth: ({ user, accessToken, refreshToken }) =>
        set({ user, accessToken, refreshToken, isAuthenticated: true }),
      updateUser: (userData) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...userData } : null,
        })),
      logout: () =>
        set({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false }),
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

interface PipelineState {
  leads: Lead[];
  filters: LeadFilters;
  selectedLeadId: string | null;
  dragOverColumn: LeadStage | null;
  isLoading: boolean;
  error: string | null;
  setLeads: (leads: Lead[]) => void;
  addLead: (lead: Lead) => void;
  updateLead: (id: string, data: Partial<Lead>) => void;
  removeLead: (id: string) => void;
  moveLead: (id: string, newStage: LeadStage) => void;
  setFilters: (filters: Partial<LeadFilters>) => void;
  resetFilters: () => void;
  setSelectedLead: (id: string | null) => void;
  setDragOverColumn: (stage: LeadStage | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  reorderLeadsInStage: (stage: LeadStage, leadIds: string[]) => void;
}

const defaultFilters: LeadFilters = {
  page: 1,
  limit: 50,
  sortBy: 'ultimaInteracao',
  sortOrder: 'desc',
};

export const usePipelineStore = create<PipelineState>()(
  persist(
    (set) => ({
      leads: [],
      filters: defaultFilters,
      selectedLeadId: null,
      dragOverColumn: null,
      isLoading: false,
      error: null,
      setLeads: (leads) => set({ leads }),
      addLead: (lead) => set((state) => ({ leads: [lead, ...state.leads] })),
      updateLead: (id, data) =>
        set((state) => ({
          leads: state.leads.map((l) => (l.id === id ? { ...l, ...data } : l)),
        })),
      removeLead: (id) =>
        set((state) => ({
          leads: state.leads.filter((l) => l.id !== id),
        })),
      moveLead: (id, newStage) =>
        set((state) => ({
          leads: state.leads.map((l) =>
            l.id === id ? { ...l, etapa: newStage, ultimaInteracao: new Date().toISOString() } : l
          ),
        })),
      setFilters: (filters) =>
        set((state) => ({
          filters: { ...state.filters, ...filters, page: 1 },
        })),
      resetFilters: () => set({ filters: defaultFilters }),
      setSelectedLead: (id) => set({ selectedLeadId: id }),
      setDragOverColumn: (stage) => set({ dragOverColumn: stage }),
      setLoading: (loading) => set({ isLoading: loading }),
      setError: (error) => set({ error }),
      reorderLeadsInStage: (stage, leadIds) =>
        set((state) => {
          const stageLeads = state.leads.filter((l) => l.etapa === stage);
          const otherLeads = state.leads.filter((l) => l.etapa !== stage);
          const reordered = leadIds
            .map((id) => stageLeads.find((lead) => lead.id === id))
            .filter((lead): lead is Lead => Boolean(lead));
          return { leads: [...otherLeads, ...reordered] };
        }),
    }),
    {
      name: 'pipeline-storage',
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({
        filters: state.filters,
      }),
    }
  )
);
