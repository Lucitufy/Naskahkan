/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Port dikunci: data IndexedDB terikat pada alamat, termasuk port.
export default defineConfig({
  base: './',
  plugins: [react()],
  server: { port: 5173, strictPort: true },
  test: { setupFiles: ['tests/setup.ts'] },
});
