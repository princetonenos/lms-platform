import { apiClient } from './client';

export const analyticsApi = {
  getDashboardSummary: () => apiClient.get('/analytics/dashboard').then((r) => r.data),
  getAttendanceReport: (params?: { classId?: string; startDate?: string; endDate?: string }) =>
    apiClient.get('/analytics/reports/attendance', { params }).then((r) => r.data),
  getGradeReport: (params?: { classId?: string; termId?: string }) =>
    apiClient.get('/analytics/reports/grades', { params }).then((r) => r.data),
  getEnrollmentTrends: () => apiClient.get('/analytics/reports/enrollment').then((r) => r.data),
  getPlatformRevenue: () => apiClient.get('/analytics/platform/revenue').then((r) => r.data),
  getSystemHealth: () => apiClient.get('/analytics/platform/health').then((r) => r.data),
};
