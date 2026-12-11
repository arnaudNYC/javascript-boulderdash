import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Relative asset paths, so the build works from any folder (e.g. GitHub Pages project sites).
  base: './',
  test: {
    include: ['src/**/*.test.ts'],
  },
});
