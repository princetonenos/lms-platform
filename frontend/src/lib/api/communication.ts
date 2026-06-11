import { apiClient } from './client';

export const communicationApi = {
  // Messages
  sendMessage: (data: any) => apiClient.post('/communication/messages', data).then((r) => r.data),
  getConversations: () => apiClient.get('/communication/messages/conversations').then((r) => r.data),
  getConversation: (userId: string) => apiClient.get(`/communication/messages/conversation/${userId}`).then((r) => r.data),
  markAsRead: (messageIds: string[]) => apiClient.patch('/communication/messages/read', { messageIds }).then((r) => r.data),

  // Announcements
  getAnnouncements: (params?: any) => apiClient.get('/communication/announcements', { params }).then((r) => r.data),
  createAnnouncement: (data: any) => apiClient.post('/communication/announcements', data).then((r) => r.data),
  markAnnouncementRead: (id: string) => apiClient.patch(`/communication/announcements/${id}/read`).then((r) => r.data),

  // Discussions
  getDiscussions: (params?: any) => apiClient.get('/communication/discussions', { params }).then((r) => r.data),
  getDiscussion: (id: string) => apiClient.get(`/communication/discussions/${id}`).then((r) => r.data),
  createDiscussion: (data: any) => apiClient.post('/communication/discussions', data).then((r) => r.data),
  addReply: (id: string, data: any) => apiClient.post(`/communication/discussions/${id}/replies`, data).then((r) => r.data),
};
