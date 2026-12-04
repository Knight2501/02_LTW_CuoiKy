// client/src/api/uploads.api.js
// API tải ảnh theo CONTRACT §8.3.
import { http } from './http.js';

export const uploadsApi = {
  uploadImage: (file) => {
    const formData = new FormData();
    formData.append('image', file); // field "image"
    return http.post('/uploads', formData);
  },
};
