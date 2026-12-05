import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';

export async function hashPassword(plainPassword) {
  if (!plainPassword || typeof plainPassword !== 'string' || plainPassword.length < 6) {
    throw new Error('Password must be at least 6 characters long');
  }
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(plainPassword, salt);
}

export async function comparePassword(plainPassword, passwordHash) {
  if (!plainPassword || !passwordHash) return false;
  return bcrypt.compare(plainPassword, passwordHash);
}

export function generateToken(payload, expiresIn = null) {
  return jwt.sign(payload, config.jwtSecret, {
    expiresIn: expiresIn || config.jwtExpiresIn
  });
}

const revokedTokens = new Set();

export function revokeToken(token) {
  if (token && typeof token === 'string') {
    revokedTokens.add(token);
  }
}

export function isTokenRevoked(token) {
  if (!token || typeof token !== 'string') return true;
  return revokedTokens.has(token);
}

export function clearRevokedTokens() {
  revokedTokens.clear();
}

export function verifyToken(token) {
  try {
    if (isTokenRevoked(token)) {
      return null;
    }
    return jwt.verify(token, config.jwtSecret);
  } catch (err) {
    return null;
  }
}

export function normalizeMobileNumber(mobile) {
  if (!mobile) return '';
  const digits = String(mobile).replace(/\D/g, '');
  // Extract 10 digits if formatted with +91 or leading 0
  if (digits.length > 10 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length > 10 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits;
}

export function normalizeEmail(email) {
  if (!email) return '';
  return String(email).trim().toLowerCase();
}
