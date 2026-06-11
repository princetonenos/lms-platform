import { apiClient } from './client';

export const institutionsApi = {
  getInstitutions: (params?: any) => apiClient.get('/institutions', { params }).then((r) => r.data),
  getInstitution: (id: string) => apiClient.get(`/institutions/${id}`).then((r) => r.data),
  createInstitution: (data: any) => apiClient.post('/institutions', data).then((r) => r.data),
  updateInstitution: (id: string, data: any) => apiClient.patch(`/institutions/${id}`, data).then((r) => r.data),
  deleteInstitution: (id: string) => apiClient.delete(`/institutions/${id}`).then((r) => r.data),
  getSettings: (id: string) => apiClient.get(`/institutions/${id}/settings`).then((r) => r.data),
  updateSettings: (id: string, data: any) => apiClient.patch(`/institutions/${id}/settings`, data).then((r) => r.data),
  getRevenue: () => apiClient.get('/analytics/platform/revenue').then((r) => r.data),
};
