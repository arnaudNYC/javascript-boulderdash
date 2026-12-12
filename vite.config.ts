import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Where the app is served from. Defaults to the site root; set BASE_PATH to serve it from a
  // sub-folder, e.g. BASE_PATH=/javascript-boulderdash/ for a GitHub Pages project site.
  base: process.env.BASE_PATH ?? '/',
  test: {
    include: ['src/**/*.test.ts'],
  },
});
