import { apiClient } from './client';

export const learningApi = {
  // Courses
  getCourses: (params?: any) => apiClient.get('/learning/courses', { params }).then((r) => r.data),
  getCourse: (id: string) => apiClient.get(`/learning/courses/${id}`).then((r) => r.data),
  createCourse: (data: any) => apiClient.post('/learning/courses', data).then((r) => r.data),
  publishCourse: (id: string) => apiClient.patch(`/learning/courses/${id}/publish`).then((r) => r.data),
  archiveCourse: (id: string) => apiClient.patch(`/learning/courses/${id}/archive`).then((r) => r.data),
  enrollStudents: (id: string, studentIds: string[]) =>
    apiClient.post(`/learning/courses/${id}/enroll`, { studentIds }).then((r) => r.data),

  // Modules
  getModules: (courseId: string) => apiClient.get(`/learning/courses/${courseId}/modules`).then((r) => r.data),
  createModule: (data: any) => apiClient.post('/learning/modules', data).then((r) => r.data),

  // Lessons
  createLesson: (data: any) => apiClient.post('/learning/lessons', data).then((r) => r.data),
  publishLesson: (id: string) => apiClient.patch(`/learning/lessons/${id}/publish`).then((r) => r.data),
  updateProgress: (lessonId: string, data: any) =>
    apiClient.post(`/learning/lessons/${lessonId}/progress`, data).then((r) => r.data),
};
