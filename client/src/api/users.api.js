// client/src/api/users.api.js
import { http } from './http.js';

export const usersApi = {
  updateMe: (payload) => http.put('/users/me', payload),
};
