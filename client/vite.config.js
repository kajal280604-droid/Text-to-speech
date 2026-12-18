import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In development the API and generated audio are proxied to the Express server
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:5000',
      '/audio': 'http://localhost:5000',
    },
  },
});
