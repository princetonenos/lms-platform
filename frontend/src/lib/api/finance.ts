import { apiClient } from './client';

export const financeApi = {
  // Fee Structures
  getFeeStructures: (params?: any) => apiClient.get('/finance/structures', { params }).then((r) => r.data),
  createFeeStructure: (data: any) => apiClient.post('/finance/structures', data).then((r) => r.data),
  getFeeStructure: (id: string) => apiClient.get(`/finance/structures/${id}`).then((r) => r.data),

  // Fee Items
  createFeeItem: (data: any) => apiClient.post('/finance/items', data).then((r) => r.data),

  // Fee Assignments
  assignFee: (data: any) => apiClient.post('/finance/assignments', data).then((r) => r.data),
  getStudentFees: (id: string) => apiClient.get(`/finance/students/${id}/fees`).then((r) => r.data),

  // Payments
  recordPayment: (data: any) => apiClient.post('/finance/payments', data).then((r) => r.data),
  getPayments: (params?: any) => apiClient.get('/finance/payments', { params }).then((r) => r.data),

  // Summary
  getSummary: (params?: any) => apiClient.get('/finance/summary', { params }).then((r) => r.data),
};
