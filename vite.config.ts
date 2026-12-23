import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

// Components compile against src/money, so every price is rendered in both currencies (server and browser alike).
const moneyRuntime = {
  '@money/jsx-runtime': path.resolve(__dirname, 'src/money/jsx-runtime.ts'),
  '@money/jsx-dev-runtime': path.resolve(__dirname, 'src/money/jsx-dev-runtime.ts'),
};

export default defineConfig(({ isSsrBuild }) => {
  /**
   * SSR build (`vite build --ssr src/entry-server.tsx --outDir dist-ssr`) is
   * build-time only and never deployed: it produces the render function that
   * scripts/prerender-route-metadata.mjs uses to write each route's real page
   * body into its prerendered HTML. The client multi-page input and the vendor
   * manualChunks below apply to the browser build only.
   */
  if (isSsrBuild) {
    return {
      plugins: [react({ jsxImportSource: '@money' }), tailwindcss()],
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        ...moneyRuntime,
        },
      },
      build: {
        ssr: 'src/entry-server.tsx',
        outDir: 'dist-ssr',
        emptyOutDir: true,
        copyPublicDir: false,
      },
    };
  }

  return {
    plugins: [react({ jsxImportSource: '@money' }), tailwindcss()],
    // SECURITY: No API keys are injected into the client bundle.
    // All Gemini API calls go through the Express server proxy at /api/*.
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
        ...moneyRuntime,
      },
    },
    build: {
      rollupOptions: {
        /**
         * Multi-page input. The main entry is the SPA; the second entry is the
         * static /young-learners-speaking/ page, which embeds a small React
         * island (YL BotUI) via `<script type="module" src="/src/yl/main.tsx">`.
         *
         * Vite emits dist/index.html + dist/young-learners-speaking/index.html,
         * each with their hashed JS/CSS asset references rewritten in-place.
         * Static assets under public/young-learners-speaking/assets/* continue
         * to be copied verbatim to dist/young-learners-speaking/assets/*.
         */
        input: {
          main: path.resolve(__dirname, 'index.html'),
          'young-learners-speaking': path.resolve(
            __dirname,
            'young-learners-speaking/index.html',
          ),
        },
        output: {
          /**
           * P1-B: Split long-lived vendor libraries into separate hashed chunks.
           * These are stable across app code deploys — browsers cache them
           * independently, so returning visitors pay zero download cost for
           * vendor code after the first visit.
           *
           * motion/react is ~132KB source and used by Navbar, Hero,
           * InstitutionalDecisionSnapshot, and Services (all synchronous).
           * Splitting it means the browser can start parsing react first and
           * then motion, rather than one monolithic 702KB parse task.
           *
           * vendor-react is now shared between the SPA and the YL island.
           */
          manualChunks: {
            'vendor-react':  ['react', 'react-dom', 'react-dom/client'],
            'vendor-motion': ['motion', 'motion/react'],
            'vendor-lucide': ['lucide-react'],
          },
        },
      },
    },
    server: {
      port: process.env.PORT ? parseInt(process.env.PORT, 10) : 5173,
      hmr: process.env.DISABLE_HMR !== 'true',
      // Proxy API requests to the Express backend during development
      proxy: {
        '/api': {
          target: 'http://localhost:3001',
          changeOrigin: true,
        },
      },
    },
  };
});
