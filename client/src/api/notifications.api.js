import { http } from './http.js';

export const notificationsApi = {
  list: (params) => http.get('/notifications', { params }),
  markRead: (id) => http.put(`/notifications/${id}/read`),
  markAllRead: () => http.put('/notifications/read-all'),
  remove: (id) => http.delete(`/notifications/${id}`),
  clear: (all = false) => http.delete('/notifications', { params: all ? { all: 'true' } : {} }),
};
