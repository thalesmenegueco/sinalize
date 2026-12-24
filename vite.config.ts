import { defineConfig } from 'vite'
import type { Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'

// O Vite preview não interpreta vercel.json. Reproduz as reescritas das
// aulas e o fallback legado localmente, para testar o HTML de produção.
function previewStaticRoutes(): Plugin {
  return {
    name: 'sinalize-preview-static-routes',
    configurePreviewServer(server) {
      const dist = resolve(server.config.root, server.config.build.outDir);
      server.middlewares.use((req, res, next) => {
        if (req.method !== 'GET' && req.method !== 'HEAD') return next();
        const url = new URL(req.url ?? '/', 'http://localhost');
        const path = url.pathname.replace(/\/+$/, '') || '/';
        if (path !== url.pathname) {
          res.writeHead(308, { Location: path + url.search });
          res.end();
          return;
        }
        const target = /^\/_ssg\/aulas\/([1-9][0-9]*)\/([1-9][0-9]*)(?:\.html)?$/.exec(path);
        if (target) {
          res.writeHead(308, { Location: `/aulas?modulo=${target[1]}&video=${target[2]}` });
          res.end();
          return;
        }
        if (path === '/aulas') {
          const moduleId = url.searchParams.get('modulo') ?? '';
          const videoId = url.searchParams.get('video') ?? '';
          const numericId = /^[1-9][0-9]*$/;
          const legacy = url.searchParams.has('moduleId') || url.searchParams.has('videoId');
          if (!legacy && numericId.test(moduleId) && numericId.test(videoId)) {
            const file = `/_ssg/aulas/${moduleId}/${videoId}.html`;
            if (existsSync(resolve(dist, '.' + file))) {
              req.url = file;
              return next();
            }
          }
          req.url = '/_spa.html';
        } else if (['/classes', '/article', '/courses', '/dictionary', '/articles-list', '/puralibras'].includes(path)) {
          req.url = '/_spa.html';
        }
        next();
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ isPreview }) => ({
  plugins: [
    react(),
    tailwindcss(),
    previewStaticRoutes(),
  ],
  // No dev, BrowserRouter continua aceitando links profundos normalmente.
  // No preview, páginas não existentes não devem receber a home estática.
  appType: isPreview ? 'mpa' : 'spa',
  resolve: {
    tsconfigPaths: true
  }
}))
