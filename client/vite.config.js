import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In dev, /api calls are forwarded to the Express server
export default defineConfig({
  plugins: [react()],
  server: {
    fs: { allow: ['.', '../server/data'] },
    port: 5173, proxy: { '/api': 'http://localhost:5000' } },
});
