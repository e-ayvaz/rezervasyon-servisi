import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Anahtar tarayıcıya verilmez; isteğe yalnız bu geliştirme sunucusu ekler.
const headers = { authorization: `Bearer ${process.env.API_TOKEN ?? ''}` };

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 5173, strictPort: true, proxy: { '/v1': { target: 'http://127.0.0.1:5030', headers } } },
});
