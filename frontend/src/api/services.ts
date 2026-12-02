/**
 * Typed service functions for every backend API endpoint.
 * These are the only places that make HTTP calls — pages/components
 * never use apiClient directly.
 */
import apiClient from './client';
import type {
  AuthLoginResponse,
  User,
  LogEvent,
  LogUploadResponse,
  Alert,
  AlertPatchPayload,
  DetectionRule,
  CreateRulePayload,
  Report,
  GenerateReportPayload,
  GenerateReportResponse,
} from '@/types';

// ─── Auth ─────────────────────────────────────────────────────────────────────

export const authApi = {
  register: (payload: { name: string; email: string; password: string }) =>
    apiClient.post<{ message: string; user_id: number }>('/auth/register', payload),

  login: (payload: { email: string; password: string }) =>
    apiClient.post<AuthLoginResponse>('/auth/login', payload),

  profile: () =>
    apiClient.get<User>('/auth/profile'),

  requestPasswordReset: (email: string) =>
    apiClient.post<{ message: string; demo_reset_token?: string }>('/auth/password-reset/request', { email }),

  confirmPasswordReset: (token: string, password: string) =>
    apiClient.post<{ message: string }>('/auth/password-reset/confirm', { token, password }),
};

// ─── Logs ─────────────────────────────────────────────────────────────────────

export const logsApi = {
  upload: (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return apiClient.post<LogUploadResponse>('/logs/upload', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  list: (params?: { log_type?: string; status?: string; limit?: number }) =>
    apiClient.get<LogEvent[]>('/logs', { params }),

  getById: (id: number) =>
    apiClient.get<LogEvent>(`/logs/${id}`),
};

// ─── Alerts ───────────────────────────────────────────────────────────────────

export const alertsApi = {
  list: (params?: { status?: string; severity?: string }) =>
    apiClient.get<Alert[]>('/alerts', { params }),

  patch: (id: number, payload: AlertPatchPayload) =>
    apiClient.patch<{ message: string; alert: Alert }>(`/alerts/${id}`, payload),

  delete: (id: number) =>
    apiClient.delete<{ message: string }>(`/alerts/${id}`),
};

// ─── Reports ──────────────────────────────────────────────────────────────────

export const reportsApi = {
  generate: (payload: GenerateReportPayload) =>
    apiClient.post<GenerateReportResponse>('/reports/generate', payload),

  list: () =>
    apiClient.get<Report[]>('/reports'),

  download: (filename: string) =>
    apiClient.get(`/reports/${encodeURIComponent(filename)}`, { responseType: 'blob' }),
};

// ─── Detection Rules ──────────────────────────────────────────────────────────

export const rulesApi = {
  list: () =>
    apiClient.get<DetectionRule[]>('/rules'),

  create: (payload: CreateRulePayload) =>
    apiClient.post<DetectionRule>('/rules', payload),

  update: (id: number, payload: Partial<CreateRulePayload> & { enabled?: boolean }) =>
    apiClient.put<DetectionRule>(`/rules/${id}`, payload),

  delete: (id: number) =>
    apiClient.delete<{ message: string }>(`/rules/${id}`),
};
