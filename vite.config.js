import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { sendTelegramNotification } from './src/services/telegramService.js';

// Backend Telegram API Middleware for development & preview
function telegramBackendPlugin() {
  return {
    name: 'telegram-backend-plugin',
    configureServer(server) {
      server.middlewares.use('/api/telegram-enquiry', async (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'Method Not Allowed' }));
          return;
        }

        let body = '';
        req.on('data', chunk => { body += chunk; });
        req.on('end', async () => {
          try {
            const enquiry = JSON.parse(body || '{}');
            const result = await sendTelegramNotification(enquiry);
            res.setHeader('Content-Type', 'application/json');
            res.statusCode = result.success ? 200 : 200; // Return 200 so UI can process status gracefully
            res.end(JSON.stringify(result));
          } catch (err) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ success: false, error: 'Failed to process enquiry notification' }));
          }
        });
      });
    }
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), telegramBackendPlugin()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        configure: (proxy) => {
          proxy.on('error', (err, req, res) => {
            if (res && !res.headersSent) {
              res.writeHead(503, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({
                success: false,
                offline: true,
                message: 'Express backend server on port 5000 is starting or unreachable.'
              }));
            }
          });
        }
      }
    }
  },
  preview: {
    host: '0.0.0.0',
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        configure: (proxy) => {
          proxy.on('error', (err, req, res) => {
            if (res && !res.headersSent) {
              res.writeHead(503, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({
                success: false,
                offline: true,
                message: 'Express backend server on port 5000 is starting or unreachable.'
              }));
            }
          });
        }
      }
    }
  },
  build: {
    chunkSizeWarningLimit: 600,
    cssCodeSplit: true,
    reportCompressedSize: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('lucide-react')) {
              return 'vendor-icons';
            }
            if (id.includes('react') || id.includes('react-dom') || id.includes('react-router-dom')) {
              return 'vendor-react';
            }
            return 'vendor-libs';
          }
        }
      }
    }
  }
});
