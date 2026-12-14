import { http } from './http.js';

export const roleRequestsApi = {
  mine: () => http.get('/role-requests/mine'),
  create: (payload) => http.post('/role-requests', payload),
  cancelMine: (id) => http.delete(`/role-requests/mine/${id}`),
  selfDemote: () => http.post('/role-requests/self-demote'),
  adminList: (params) => http.get('/role-requests', { params }),
  adminApprove: (id) => http.put(`/role-requests/${id}/approve`),
  adminReject: (id, payload) => http.put(`/role-requests/${id}/reject`, payload),
};
