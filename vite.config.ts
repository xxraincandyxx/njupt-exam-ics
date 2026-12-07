import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative base so the site works on GitHub Pages under any repo name/path.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        // Keep the heavy SheetJS parser in its own cacheable chunk.
        manualChunks: { xlsx: ['xlsx'] },
      },
    },
  },
});
