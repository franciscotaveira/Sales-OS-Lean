import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Call, CallFilters, CallStatus } from '@/lib/types';

interface CallState {
  calls: Call[];
  filters: CallFilters;
  selectedCallId: string | null;
  isLoading: boolean;
  error: string | null;
  setCalls: (calls: Call[]) => void;
  addCall: (call: Call) => void;
  updateCall: (id: string, data: Partial<Call>) => void;
  removeCall: (id: string) => void;
  setFilters: (filters: Partial<CallFilters>) => void;
  resetFilters: () => void;
  setSelectedCall: (id: string | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  updateCallAnalysis: (id: string, analysis: Call['analise']) => void;
}

const defaultCallFilters: CallFilters = {
  page: 1,
  limit: 50,
  sortBy: 'dataHora',
  sortOrder: 'desc',
};

export const useCallStore = create<CallState>()(
  persist(
    (set) => ({
      calls: [],
      filters: defaultCallFilters,
      selectedCallId: null,
      isLoading: false,
      error: null,
      setCalls: (calls) => set({ calls }),
      addCall: (call) => set((state) => ({ calls: [call, ...state.calls] })),
      updateCall: (id, data) =>
        set((state) => ({
          calls: state.calls.map((c) => (c.id === id ? { ...c, ...data } : c)),
        })),
      removeCall: (id) =>
        set((state) => ({
          calls: state.calls.filter((c) => c.id !== id),
        })),
      setFilters: (filters) =>
        set((state) => ({
          filters: { ...state.filters, ...filters, page: 1 },
        })),
      resetFilters: () => set({ filters: defaultCallFilters }),
      setSelectedCall: (id) => set({ selectedCallId: id }),
      setLoading: (loading) => set({ isLoading: loading }),
      setError: (error) => set({ error }),
      updateCallAnalysis: (id, analysis) =>
        set((state) => ({
          calls: state.calls.map((c) =>
            c.id === id ? { ...c, analise: analysis, transcricao: analysis?.transcricao ?? c.transcricao } : c
          ),
        })),
    }),
    {
      name: 'call-storage',
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({
        filters: state.filters,
      }),
    }
  )
);