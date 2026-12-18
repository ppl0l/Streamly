import crypto from 'crypto';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const baseJwtSecret = process.env.JWT_SECRET || 'streamly_jwt_secret_dev_key_2026';
const jwtSecret =
  process.env.RESET_SESSION_ON_BOOT === 'true'
    ? `${baseJwtSecret}_${crypto.randomUUID()}`
    : baseJwtSecret;

export const env = {
  PORT: parseInt(process.env.PORT || '5000', 10),
  NODE_ENV: process.env.NODE_ENV || 'development',
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',
  DB: {
    HOST: process.env.DB_HOST || 'localhost',
    PORT: parseInt(process.env.DB_PORT || '3306', 10),
    USER: process.env.DB_USER || 'streamly_user',
    PASSWORD: process.env.DB_PASSWORD || 'streamly_password',
    NAME: process.env.DB_NAME || 'streamly_db',
  },
  JWT: {
    SECRET: jwtSecret,
    EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  },
  POISKKINO_API_KEY: process.env.POISKKINO_API_KEY || '4E29J5Z-B55M2VQ-G57NG30-PX2F8NR',
  SMTP: {
    HOST: process.env.SMTP_HOST || '',
    PORT: parseInt(process.env.SMTP_PORT || '587', 10),
    SECURE: process.env.SMTP_SECURE === 'true',
    USER: process.env.SMTP_USER || '',
    PASS: process.env.SMTP_PASS || '',
    FROM: process.env.SMTP_FROM || '"Streamly" <no-reply@streamly.io>',
  },
};
