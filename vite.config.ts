import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
// import mkcert from 'vite-plugin-mkcert';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    exclude: ['lucide-react'],
    include: [
      'yet-another-react-lightbox',
      'yet-another-react-lightbox/plugins/thumbnails',
      'yet-another-react-lightbox/plugins/zoom',
      'yet-another-react-lightbox/plugins/fullscreen',
    ],
  },
  server: {
    host: true,
  },
  preview: {
    host: true,
  },
});
