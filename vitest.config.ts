import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// Yalnız bileşen testleri (.tsx). Kural ve API testleri node:test ile, paket kurmadan çalışır.
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    include: ['test/**/*.test.tsx'],
    setupFiles: ['test/support/componentSetup.ts'],
    // Node 25'in kendi localStorage'ı, jsdom'unkinin yerine geçiyor.
    execArgv: ['--no-experimental-webstorage'],
    restoreMocks: true,
    unstubGlobals: true,
  },
});
