import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        injectRegister: null,
        includeAssets: ['icon.svg', 'apple-touch-icon.png'],
        manifest: {
          id: '/',
          name: 'WebGen Beta — Generador de webs',
          short_name: 'WebGen',
          description:
            'App Beta instalable para explorar 10 webs de ejemplo, crear la tuya y editar diseños y colores en directo.',
          lang: 'es',
          theme_color: '#0F172A',
          background_color: '#F8FAFC',
          display: 'standalone',
          start_url: '/',
          scope: '/',
          icons: [
            {
              src: '/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          cleanupOutdatedCaches: true,
          clientsClaim: true,
          skipWaiting: true,
          globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2}'],
          globIgnores: ['**/shared/imagenes/**'],
          navigateFallback: '/index.html',
          navigateFallbackDenylist: [
            /^\/api\//,
            /^\/sitemap\.xml$/,
            /^\/robots\.txt$/,
            /^\/shared\//,
            /^\/assets\//,
            /^\/[^/]+\/shared\//,
            /^\/[^/]+\/.*\.html$/,
          ],
          runtimeCaching: [
            {
              urlPattern: /\/shared\/imagenes\/.*\.(?:jpg|jpeg|png|webp)$/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'webgen-imagenes-cache',
                expiration: {
                  maxEntries: 30,
                  maxAgeSeconds: 60 * 60 * 24 * 30,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: {
                  maxEntries: 12,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-cache',
                expiration: {
                  maxEntries: 16,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
          ],
        },
        devOptions: {
          enabled: true,
          type: 'module',
        },
      }),
      // Sirve y copia motor/shared/imagenes/ y motor/src/shared/{estilos.css,app.js} bajo /shared/
      // como fuente única de verdad en dev, build y webs publicadas en Cloudflare KV.
      {
        name: 'serve-and-copy-motor-images',
        configureServer(server) {
          const motorImgs = path.resolve(__dirname, 'motor/shared/imagenes');
          const motorSharedSrc = path.resolve(__dirname, 'motor/src/shared');
          server.middlewares.use('/shared', (req, res, next) => {
            const rel = decodeURIComponent((req.url || '').split('?')[0]);
            if (rel === '/estilos.css' || rel === '/app.js') {
              const assetPath = path.join(motorSharedSrc, rel.slice(1));
              if (fs.existsSync(assetPath) && fs.statSync(assetPath).isFile()) {
                res.setHeader(
                  'Content-Type',
                  rel.endsWith('.css')
                    ? 'text/css; charset=utf-8'
                    : 'application/javascript; charset=utf-8',
                );
                fs.createReadStream(assetPath).pipe(res);
                return;
              }
            }
            if (rel.startsWith('/imagenes/')) {
              const fileName = path.basename(rel);
              if (!fileName || fileName === '.' || fileName === '..') {
                next();
                return;
              }
              const fullPath = path.join(motorImgs, fileName);
              if (!fs.existsSync(fullPath) || !fs.statSync(fullPath).isFile()) {
                next();
                return;
              }
              const ext = path.extname(fileName).toLowerCase();
              const mime =
                ext === '.jpg' || ext === '.jpeg'
                  ? 'image/jpeg'
                  : ext === '.png'
                    ? 'image/png'
                    : ext === '.webp'
                      ? 'image/webp'
                      : 'application/octet-stream';
              res.setHeader('Content-Type', mime);
              fs.createReadStream(fullPath).pipe(res);
              return;
            }
            next();
          });
        },
        apply: undefined,
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const motorImgs = path.resolve(__dirname, 'motor/shared/imagenes');
          const motorSharedSrc = path.resolve(__dirname, 'motor/src/shared');
          const distShared = path.resolve(distDir, 'shared');
          const distImgs = path.resolve(distShared, 'imagenes');
          if (fs.existsSync(distDir)) {
            fs.mkdirSync(distShared, {recursive: true});
            for (const f of ['estilos.css', 'app.js']) {
              const src = path.join(motorSharedSrc, f);
              if (fs.existsSync(src)) {
                fs.copyFileSync(src, path.join(distShared, f));
              }
            }
            if (fs.existsSync(motorImgs)) {
              fs.cpSync(motorImgs, distImgs, {recursive: true, force: true});
            }
          }
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: true as const,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
