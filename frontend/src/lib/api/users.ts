import { apiClient } from './client';

export const usersApi = {
  getUsers: (params?: any) => apiClient.get('/users', { params }).then((r) => r.data),
  getUser: (id: string) => apiClient.get(`/users/${id}`).then((r) => r.data),
  createUser: (data: any) => apiClient.post('/users', data).then((r) => r.data),
  updateUser: (id: string, data: any) => apiClient.patch(`/users/${id}`, data).then((r) => r.data),
  deleteUser: (id: string) => apiClient.delete(`/users/${id}`).then((r) => r.data),
  inviteUser: (data: any) => apiClient.post('/users/invite', data).then((r) => r.data),
  getTeachers: () => apiClient.get('/users/teachers').then((r) => r.data),
  getStudents: () => apiClient.get('/users/students').then((r) => r.data),
  getParents: () => apiClient.get('/users/parents').then((r) => r.data),
};
