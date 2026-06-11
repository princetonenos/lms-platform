import { apiClient } from './client';

export const academicApi = {
  // Academic Years
  getYears: () => apiClient.get('/academic/years').then((r) => r.data),
  createYear: (data: any) => apiClient.post('/academic/years', data).then((r) => r.data),
  setActiveYear: (id: string) => apiClient.patch(`/academic/years/${id}/set-active`).then((r) => r.data),

  // Terms
  getTerms: (yearId?: string) => apiClient.get('/academic/terms', { params: { yearId } }).then((r) => r.data),
  createTerm: (data: any) => apiClient.post('/academic/terms', data).then((r) => r.data),

  // Classes
  getClasses: () => apiClient.get('/academic/classes').then((r) => r.data),
  createClass: (data: any) => apiClient.post('/academic/classes', data).then((r) => r.data),

  // Streams
  getStreams: (classId?: string) => apiClient.get('/academic/streams', { params: { classId } }).then((r) => r.data),
  createStream: (data: any) => apiClient.post('/academic/streams', data).then((r) => r.data),

  // Subjects
  getSubjects: () => apiClient.get('/academic/subjects').then((r) => r.data),
  createSubject: (data: any) => apiClient.post('/academic/subjects', data).then((r) => r.data),

  // Timetable
  getTimetable: (params?: any) => apiClient.get('/academic/timetable', { params }).then((r) => r.data),
  createTimetableEntry: (data: any) => apiClient.post('/academic/timetable', data).then((r) => r.data),
};
