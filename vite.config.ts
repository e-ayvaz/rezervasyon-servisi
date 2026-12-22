import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { readLocalToken } from './src/platform/localToken.ts';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      '/v1': {
        target: 'http://127.0.0.1:5030',
        // Anahtar tarayıcıya verilmez; isteğe yalnız bu geliştirme sunucusu ekler. Her istekte okunur, API yeniden başlasa da güncel kalır.
        configure: (proxy) => proxy.on('proxyReq', (request) => request.setHeader('authorization', `Bearer ${readLocalToken()}`)),
      },
    },
  },
});
