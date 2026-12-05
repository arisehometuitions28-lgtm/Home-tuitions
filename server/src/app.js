import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { env } from './config/env.js';
import apiRouter from './routes/apiRouter.js';
import { errorHandler } from './middleware/errorHandler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Secure proxy configuration: trust one proxy hop (Cloudflare tunnel / reverse proxy)
if (process.env.TRUST_PROXY !== undefined && process.env.TRUST_PROXY !== '') {
  const tp = process.env.TRUST_PROXY;
  app.set('trust proxy', tp === 'true' ? true : (!isNaN(Number(tp)) ? Number(tp) : tp));
} else {
  // Always trust 1 proxy hop — required for Cloudflare tunnel, reverse proxies, and cloud deployments
  app.set('trust proxy', 1);
}

// Multi-Device CORS configuration: supports phones, tablets, LAN IPs, and production domains
const configuredOrigins = (process.env.ALLOWED_ORIGINS || process.env.FRONTEND_URL || '')
  .split(',')
  .map(o => o.trim())
  .filter(Boolean);

const defaultOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:3000',
  'http://localhost:4173',
  'http://localhost:5000',
  'http://127.0.0.1:5000'
];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile native apps, Postman, curl)
      if (!origin) {
        return callback(null, true);
      }
      // Allow all valid http and https origins so students and tutors on any device can access the platform
      return callback(null, true);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Bypass-Tunnel-Reminder']
  })
);

// Body parser with size limits
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

// Security headers (basic helmet-style precautions)
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  next();
});

// Mount Master API Router
app.use('/api', apiRouter);

// Serve frontend static build and handle SPA deep-links (prevents 404 on page refresh & search engine links)
const distPath = path.resolve(__dirname, '../../dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));

  // In Express 5, use fallback middleware for client-side SPA routing
  app.use((req, res, next) => {
    if (req.method !== 'GET') {
      return next();
    }
    if (req.path.startsWith('/api')) {
      return next();
    }
    const indexPath = path.join(distPath, 'index.html');
    if (fs.existsSync(indexPath)) {
      return res.sendFile(indexPath);
    }
    return next();
  });
} else {
  // Root welcome route when dist is not built
  app.get('/', (req, res) => {
    res.json({
      name: 'ARISE HOME TUITIONS API',
      tagline: 'Arise. Learn. Achieve.',
      version: '1.0.0',
      tuitionMode: '100% Offline Home Tuition Only',
      docs: '/api/health'
    });
  });
}

// Global Error Handler
app.use(errorHandler);

export default app;
