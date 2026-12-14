import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  root: 'src',
  publicDir: '../public',
  base: './', // корректные относительные пути для GitHub Pages

  build: {
    outDir: '../dist',
    emptyOutDir: true,
    assetsDir: 'assets',
    rollupOptions: {
      input: {
        index: resolve(__dirname, 'src/index.html'),
        editor: resolve(__dirname, 'src/editor.html'),
        notfound: resolve(__dirname, 'src/404.html')
      },
      output: {
        manualChunks: {
          lottie: ['lottie-web']
        }
      }
    },
    chunkSizeWarningLimit: 600
  },

  server: {
    port: 3000
  }
});
