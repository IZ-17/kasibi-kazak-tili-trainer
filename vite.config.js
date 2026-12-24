import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' — относительные пути: сайт работает на GitHub Pages
// в любом репозитории (https://user.github.io/<repo>/) без правки конфигурации.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { target: 'es2019', chunkSizeWarningLimit: 700 },
});
