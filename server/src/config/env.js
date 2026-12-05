import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load root .env first (populated by Neon deployment), fallback to server/.env
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const port = parseInt(process.env.PORT || '5000', 10);
const nodeEnv = process.env.NODE_ENV || 'development';
const isProd = nodeEnv === 'production';

// In production, require explicit environment values without insecure silent fallbacks
const databaseUrl = process.env.DATABASE_URL || '';
const mongodbUri = process.env.MONGODB_URI || (isProd ? '' : 'mongodb://127.0.0.1:27017/arise_home_tuitions');
const jwtSecret = process.env.JWT_SECRET || (isProd ? '' : 'arise_home_tuitions_secure_jwt_dev_key_2026_xyz');
const jwtExpiresIn = process.env.JWT_EXPIRES_IN || '7d';
const frontendUrl = process.env.FRONTEND_URL || (isProd ? '' : 'http://localhost:5173');
const telegramBotToken = process.env.TELEGRAM_BOT_TOKEN || '';
const telegramChatId = process.env.TELEGRAM_CHAT_ID || '';

export const config = {
  port,
  nodeEnv,
  isProd,
  databaseUrl,
  mongodbUri,
  jwtSecret,
  jwtExpiresIn,
  frontendUrl,
  telegram: {
    botToken: telegramBotToken,
    chatId: telegramChatId
  },
  bootstrap: {
    adminEmail: (process.env.ADMIN_EMAIL || 'moulinandi519@gmail.com').toLowerCase().trim(),
    adminMobile: (process.env.ADMIN_MOBILE || '7569202426').trim(),
    adminPassword: process.env.ADMIN_PASSWORD || (isProd ? '' : 'AriseAdmin@2026')
  },
  // Uppercase aliases for convenience
  PORT: port,
  NODE_ENV: nodeEnv,
  IS_PROD: isProd,
  DATABASE_URL: databaseUrl,
  MONGODB_URI: mongodbUri,
  JWT_SECRET: jwtSecret,
  JWT_EXPIRES_IN: jwtExpiresIn,
  FRONTEND_URL: frontendUrl,
  TELEGRAM_BOT_TOKEN: telegramBotToken,
  TELEGRAM_CHAT_ID: telegramChatId,
  ADMIN_EMAIL: (process.env.ADMIN_EMAIL || 'moulinandi519@gmail.com').toLowerCase().trim(),
  ADMIN_MOBILE: (process.env.ADMIN_MOBILE || '7569202426').trim(),
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || (isProd ? '' : 'AriseAdmin@2026')
};

export const env = config;

/**
 * Validates environment configuration at server startup.
 * Fails fast with clear descriptive fatal errors if security requirements are not satisfied.
 */
export function validateConfig() {
  const isProduction = config.nodeEnv === 'production';

  // 1. Mandatory database configuration (PostgreSQL DATABASE_URL or MONGODB_URI)
  if (!config.databaseUrl && !config.mongodbUri) {
    throw new Error('Fatal Configuration Error: DATABASE_URL (or MONGODB_URI) is required. Please set DATABASE_URL in your environment.');
  }

  // 2. Mandatory JWT secret strength
  if (!config.jwtSecret || String(config.jwtSecret).length < 32) {
    throw new Error('Fatal Configuration Error: JWT_SECRET must be at least 32 characters long.');
  }

  // 3. Strict production assertions
  if (isProduction) {
    if (!process.env.DATABASE_URL && !process.env.MONGODB_URI) {
      throw new Error('Fatal Configuration Error: DATABASE_URL (or MONGODB_URI) environment variable is strictly required in production.');
    }
    if (!process.env.JWT_SECRET) {
      throw new Error('Fatal Configuration Error: JWT_SECRET environment variable is strictly required in production.');
    }
    if (
      config.jwtSecret.includes('dev_key') ||
      config.jwtSecret.includes('dev_secret') ||
      config.jwtSecret.includes('placeholder') ||
      config.jwtSecret.includes('your_secure')
    ) {
      throw new Error('Fatal Configuration Error: Insecure development/placeholder JWT_SECRET detected in production.');
    }
    if (!config.frontendUrl) {
      throw new Error('Fatal Configuration Error: FRONTEND_URL environment variable is strictly required in production.');
    }
  }
}

export default config;
