import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import { crx } from '@crxjs/vite-plugin';
import manifest from './manifest.config';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react(), crx({ manifest })],

  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
      '@background': resolve(__dirname, 'src/background'),
      '@content': resolve(__dirname, 'src/content'),
      '@sidepanel': resolve(__dirname, 'src/sidepanel'),
      '@popup': resolve(__dirname, 'src/popup'),
      '@hooks': resolve(__dirname, 'src/hooks'),
      '@stores': resolve(__dirname, 'src/stores'),
      '@services': resolve(__dirname, 'src/services'),
      '@lib': resolve(__dirname, 'src/lib'),
      '@constants': resolve(__dirname, 'src/constants'),
      '@providers': resolve(__dirname, 'src/providers'),
    },
  },

  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: mode === 'development',
    target: 'esnext',
    rollupOptions: {
      output: {
        // Stable, readable chunk names for easier debugging of the unpacked
        // extension. CRXJS controls entry filenames via the manifest.
        chunkFileNames: 'assets/chunks/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash][extname]',
      },
    },
  },

  // CRXJS uses a dedicated HMR port + websocket for the extension contexts.
  server: {
    cors: {
      origin: [/chrome-extension:\/\//],
    },
    hmr: {
      port: 5174,
    },
  },

  // Expose only VITE_-prefixed env vars to the client bundles.
  envPrefix: 'VITE_',
}));
