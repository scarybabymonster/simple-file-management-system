import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

// In development the Vue dev server proxies /api calls to the Express server.
export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5173,
    proxy: { '/api': 'http://localhost:3000' },
  },
});
