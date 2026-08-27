import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Template, TemplateCategory, TemplateStatus } from '@/lib/types';

interface TemplateState {
  templates: Template[];
  filters: {
    category?: TemplateCategory;
    status?: TemplateStatus;
    search?: string;
  };
  selectedTemplateId: string | null;
  isLoading: boolean;
  error: string | null;
  setTemplates: (templates: Template[]) => void;
  addTemplate: (template: Template) => void;
  updateTemplate: (id: string, data: Partial<Template>) => void;
  removeTemplate: (id: string) => void;
  setFilters: (filters: Partial<TemplateState['filters']>) => void;
  resetFilters: () => void;
  setSelectedTemplate: (id: string | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const useTemplateStore = create<TemplateState>()(
  persist(
    (set) => ({
      templates: [],
      filters: {},
      selectedTemplateId: null,
      isLoading: false,
      error: null,
      setTemplates: (templates) => set({ templates }),
      addTemplate: (template) => set((state) => ({ templates: [template, ...state.templates] })),
      updateTemplate: (id, data) =>
        set((state) => ({
          templates: state.templates.map((t) => (t.id === id ? { ...t, ...data } : t)),
        })),
      removeTemplate: (id) =>
        set((state) => ({
          templates: state.templates.filter((t) => t.id !== id),
        })),
      setFilters: (filters) =>
        set((state) => ({
          filters: { ...state.filters, ...filters },
        })),
      resetFilters: () => set({ filters: {} }),
      setSelectedTemplate: (id) => set({ selectedTemplateId: id }),
      setLoading: (loading) => set({ isLoading: loading }),
      setError: (error) => set({ error }),
    }),
    {
      name: 'template-storage',
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({
        filters: state.filters,
      }),
    }
  )
);