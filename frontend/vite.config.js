import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'root-redirect',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          if (req.url === '/' || req.url === '') {
            res.writeHead(302, { Location: '/static/react/' });
            res.end();
            return;
          }
          if (req.url === '/login' || req.url.startsWith('/login')) {
            const query = req.url.includes('?') ? '&' + req.url.split('?')[1] : '';
            res.writeHead(302, { Location: `/static/react/?page=login${query}` });
            res.end();
            return;
          }
          if (req.url === '/register' || req.url.startsWith('/register')) {
            const query = req.url.includes('?') ? '&' + req.url.split('?')[1] : '';
            res.writeHead(302, { Location: `/static/react/?page=register${query}` });
            res.end();
            return;
          }
          if (req.url === '/forgot-password' || req.url.startsWith('/forgot-password')) {
            const query = req.url.includes('?') ? '&' + req.url.split('?')[1] : '';
            res.writeHead(302, { Location: `/static/react/?page=forgot-password${query}` });
            res.end();
            return;
          }
          if (req.url === '/reset-password' || req.url.startsWith('/reset-password')) {
            const query = req.url.includes('?') ? '&' + req.url.split('?')[1] : '';
            res.writeHead(302, { Location: `/static/react/?page=reset-password${query}` });
            res.end();
            return;
          }
          if (req.url === '/app' || req.url.startsWith('/app')) {
            const query = req.url.includes('?') ? '&' + req.url.split('?')[1] : '';
            res.writeHead(302, { Location: `/static/react/?app=true${query}` });
            res.end();
            return;
          }
          if (req.url && (req.url.startsWith('/media/') || req.url.startsWith('/static/react/media/'))) {
            const mediaPath = req.url.replace('/static/react/media/', '/media/');
            res.writeHead(302, { Location: `http://127.0.0.1:8000${mediaPath}` });
            res.end();
            return;
          }
          next();
        });
      }
    }
  ],
  base: '/static/react/',
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
      '/media': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
      '/admin': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
      '/accounts': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      }
    }
  },
  build: {
    outDir: '../static/react',
    emptyOutDir: true,
  }
})
