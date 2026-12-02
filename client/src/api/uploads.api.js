// client/src/api/uploads.api.js
// Chủ sở hữu: B (Công thức)
import { http } from './http.js';

export const uploadsApi = {
  uploadImage: (file) => {
    const formData = new FormData();
    formData.append('image', file); // field "image"
    return http.post('/uploads', formData);
  },
};
