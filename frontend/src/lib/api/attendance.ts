import { apiClient } from './client';

export const attendanceApi = {
  getSessions: (params?: any) => apiClient.get('/attendance/sessions', { params }).then((r) => r.data),
  getSession: (id: string) => apiClient.get(`/attendance/sessions/${id}`).then((r) => r.data),
  createSession: (data: any) => apiClient.post('/attendance/sessions', data).then((r) => r.data),
  closeSession: (id: string) => apiClient.patch(`/attendance/sessions/${id}/close`).then((r) => r.data),
  markAttendance: (sessionId: string, records: any[]) =>
    apiClient.post(`/attendance/sessions/${sessionId}/records`, { records }).then((r) => r.data),
  getStudentAttendance: (id: string, params?: any) =>
    apiClient.get(`/attendance/students/${id}`, { params }).then((r) => r.data),
  getClassSummary: (id: string, date: string) =>
    apiClient.get(`/attendance/class/${id}/summary`, { params: { date } }).then((r) => r.data),
};
