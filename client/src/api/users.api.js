import { http } from './http.js';

export const usersApi = {
  updateMe: (payload) => http.put('/users/me', payload),
  changePassword: (payload) => http.put('/users/me/password', payload),
};
