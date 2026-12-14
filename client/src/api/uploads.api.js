import { http } from './http.js';

export const uploadsApi = {
  uploadImage: (file) => {
    const formData = new FormData();
    formData.append('image', file);
    return http.post('/uploads', formData);
  },
};
