import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, '.', '');
  return {
    plugins: [react(), tailwindcss()],
    define: {
      // Environment variables are accessed via import.meta.env.VITE_*
      // Gemini reference removed — WealthUp uses Anthropic Claude SDK
    },
    resolve: {
      alias: [
        { find: '@', replacement: path.resolve(__dirname, '.') },
        { find: /^@wealthup\/shared\/(.*)$/, replacement: `${path.resolve(__dirname, 'packages/shared/src')}/$1` },
        { find: '@wealthup/shared', replacement: path.resolve(__dirname, 'packages/shared/src/index.ts') },
      ],
    },
    build: {
      rollupOptions: {
        external: ['@sentry/react'],  // Optional dependency for error tracking
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              if (id.includes('recharts') || id.includes('d3-')) return 'vendor-charts';
              if (id.includes('motion') || id.includes('framer-motion')) return 'vendor-motion';
              if (id.includes('react-dom')) return 'vendor-react-dom';
              if (id.includes('lucide-react')) return 'vendor-icons';
            }
          },
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
    },
  };
});
