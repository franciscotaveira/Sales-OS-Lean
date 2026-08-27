import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { getSession, signOut } from 'next-auth/react';

const api = axios.create({
  baseURL: '/api',
  timeout: 30_000,
  headers: {
    'Content-Type': 'application/json',
  },
});

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value: unknown) => void;
  reject: (reason: unknown) => void;
}> = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

api.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const session = await getSession();
    if (session?.accessToken) {
      config.headers.Authorization = `Bearer ${session.accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${token}`;
          }
          return api(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const session = await getSession();
        if (session?.refreshToken) {
          const response = await axios.post('/api/auth/refresh', {
            refreshToken: session.refreshToken,
          });
          const { accessToken, refreshToken } = response.data;
          // NextAuth session update would happen here
          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          }
          processQueue(null, accessToken);
          return api(originalRequest);
        }
      } catch (refreshError) {
        processQueue(refreshError, null);
        if (typeof window !== 'undefined') {
          await signOut({ callbackUrl: '/login' });
        }
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default api;

export const apiEndpoints = {
  auth: {
    me: '/auth/me',
    refresh: '/auth/refresh',
    logout: '/auth/logout',
  },
  leads: {
    list: '/leads',
    create: '/leads',
    get: (id: string) => `/leads/${id}`,
    update: (id: string) => `/leads/${id}`,
    delete: (id: string) => `/leads/${id}`,
    moveStage: (id: string) => `/leads/${id}/stage`,
    bulkUpdate: '/leads/bulk',
    stats: '/leads/stats',
  },
  calls: {
    list: '/calls',
    create: '/calls',
    get: (id: string) => `/calls/${id}`,
    update: (id: string) => `/calls/${id}`,
    delete: (id: string) => `/calls/${id}`,
    analyze: (id: string) => `/calls/${id}/analyze`,
    recording: (id: string) => `/calls/${id}/recording`,
    stats: '/calls/stats',
  },
  templates: {
    list: '/templates',
    create: '/templates',
    get: (id: string) => `/templates/${id}`,
    update: (id: string) => `/templates/${id}`,
    delete: (id: string) => `/templates/${id}`,
    submit: (id: string) => `/templates/${id}/submit`,
    test: '/templates/test',
  },
  agent: {
    config: '/agent/config',
    updateConfig: '/agent/config',
    faqs: '/agent/faqs',
    createFaq: '/agent/faqs',
    updateFaq: (id: string) => `/agent/faqs/${id}`,
    deleteFaq: (id: string) => `/agent/faqs/${id}`,
    handoffRules: '/agent/handoff-rules',
    createHandoffRule: '/agent/handoff-rules',
    updateHandoffRule: (id: string) => `/agent/handoff-rules/${id}`,
    deleteHandoffRule: (id: string) => `/agent/handoff-rules/${id}`,
    test: '/agent/test',
  },
  webhooks: {
    list: '/webhooks',
    get: (id: string) => `/webhooks/${id}`,
    reprocess: (id: string) => `/webhooks/${id}/reprocess`,
    stats: '/webhooks/stats',
  },
  dashboard: {
    stats: '/dashboard/stats',
    funil: '/dashboard/funil',
    leadsPorOrigem: '/dashboard/leads-por-origem',
    receitaPorSemana: '/dashboard/receita-por-semana',
    atividadeRecente: '/dashboard/atividade-recente',
  },
  settings: {
    get: '/settings',
    update: '/settings',
  },
};