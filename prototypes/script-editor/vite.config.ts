/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// *.check.ts supaya test prototipe tidak ikut dijalankan "npm test" aplikasi utama.
export default defineConfig({
  plugins: [react()],
  server: { port: 5174, strictPort: true },
  test: { include: ['tests/**/*.check.ts'] },
});
