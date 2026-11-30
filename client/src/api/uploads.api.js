// client/src/api/uploads.api.js
// [STUB Phase 0] Chủ sở hữu: B (Công thức). A tạo khung đúng tên export/props (CONTRACT §3 #5); chủ sở hữu ghi đè.
import { http } from './http.js';

export const uploadsApi = {
  uploadImage: (file) => {
    const formData = new FormData();
    formData.append('image', file); // field "image"
    return http.post('/uploads', formData);
  },
};
