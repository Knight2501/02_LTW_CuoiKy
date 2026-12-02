import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Client gọi API trực tiếp qua VITE_API_URL (server bật CORS theo CLIENT_ORIGIN)
export default defineConfig({
  plugins: [react()],
  base: '/CookingWeb/',
  server: { port: 5173 },
});
