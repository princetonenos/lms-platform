import { apiClient } from './client';

export const assessmentApi = {
  // Exams
  getExams: (params?: any) => apiClient.get('/assessment/exams', { params }).then((r) => r.data),
  getExam: (id: string) => apiClient.get(`/assessment/exams/${id}`).then((r) => r.data),
  createExam: (data: any) => apiClient.post('/assessment/exams', data).then((r) => r.data),
  publishExam: (id: string) => apiClient.patch(`/assessment/exams/${id}/publish`).then((r) => r.data),
  createExamSchedule: (data: any) => apiClient.post('/assessment/exam-schedules', data).then((r) => r.data),

  // Quizzes
  getQuizzes: (params?: any) => apiClient.get('/assessment/quizzes', { params }).then((r) => r.data),
  getQuiz: (id: string) => apiClient.get(`/assessment/quizzes/${id}`).then((r) => r.data),
  createQuiz: (data: any) => apiClient.post('/assessment/quizzes', data).then((r) => r.data),
  publishQuiz: (id: string) => apiClient.patch(`/assessment/quizzes/${id}/publish`).then((r) => r.data),
  startQuizAttempt: (id: string) => apiClient.post(`/assessment/quizzes/${id}/start`).then((r) => r.data),
  submitQuizAttempt: (id: string, answers: Record<string, string>) =>
    apiClient.post(`/assessment/quiz-attempts/${id}/submit`, { answers }).then((r) => r.data),

  // Assignments
  getAssignments: (params?: any) => apiClient.get('/assessment/assignments', { params }).then((r) => r.data),
  getAssignment: (id: string) => apiClient.get(`/assessment/assignments/${id}`).then((r) => r.data),
  createAssignment: (data: any) => apiClient.post('/assessment/assignments', data).then((r) => r.data),
  publishAssignment: (id: string) => apiClient.patch(`/assessment/assignments/${id}/publish`).then((r) => r.data),
  submitAssignment: (id: string, data: any) =>
    apiClient.post(`/assessment/assignments/${id}/submit`, data).then((r) => r.data),
  gradeSubmission: (id: string, data: any) =>
    apiClient.patch(`/assessment/assignment-submissions/${id}/grade`, data).then((r) => r.data),

  // Grading
  getGradingScales: () => apiClient.get('/assessment/grading-scales').then((r) => r.data),
  createGradingScale: (data: any) => apiClient.post('/assessment/grading-scales', data).then((r) => r.data),
  getStudentGrades: (id: string, params?: any) =>
    apiClient.get(`/assessment/gradebook/student/${id}`, { params }).then((r) => r.data),
  getClassGradebook: (id: string, params?: any) =>
    apiClient.get(`/assessment/gradebook/class/${id}`, { params }).then((r) => r.data),
};
