import dotenv from 'dotenv';
import path from 'path';
import { randomBytes } from 'crypto';

// Load .env from root or local workspace directory
const envPaths = [
  path.resolve(__dirname, '../../../../.env'), // from src/config -> root
  path.resolve(__dirname, '../../../.env'),    // from dist/config -> root
  path.resolve(process.cwd(), '.env'),
  path.resolve(process.cwd(), '../../.env')
];
for (const envPath of envPaths) {
  dotenv.config({ path: envPath });
}

export const ENV = {
  PORT: parseInt(process.env.PORT || '5000', 10),
  NODE_ENV: process.env.NODE_ENV || 'development',
  USE_LOCAL_DB: process.env.USE_LOCAL_DB === 'true',
  USE_IN_MEMORY_DB: process.env.USE_IN_MEMORY_DB === 'true',
  MONGODB_URI: process.env.MONGODB_URI || '',
  JWT_SECRET: process.env.JWT_SECRET || (process.env.NODE_ENV === 'production' ? '' : randomBytes(32).toString('hex')),
  AI_SERVICE_URL: process.env.AI_SERVICE_URL || 'http://localhost:8000',
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',
  OPENWEATHER_API_KEY: process.env.OPENWEATHER_API_KEY || '',
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || '',
  OPENROUTER_API_KEY: process.env.OPENROUTER_API_KEY || '',
  OPENROUTER_MODEL: process.env.OPENROUTER_MODEL || 'qwen/qwen3-4b:free',
  DATA_GOV_IN_API_KEY: process.env.DATA_GOV_IN_API_KEY || '',
  GOOGLE_MAPS_API_KEY: process.env.GOOGLE_MAPS_API_KEY || '',
  FIREBASE_PROJECT_ID: process.env.FIREBASE_PROJECT_ID || '',
  FIREBASE_SERVICE_ACCOUNT_KEY: process.env.FIREBASE_SERVICE_ACCOUNT_KEY || ''
};
