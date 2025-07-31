import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: process.env.PORT || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/professional_app',
  externalApiBaseUrl: process.env.EXTERNAL_API_BASE_URL || 'https://jsonplaceholder.typicode.com',
  jwtSecret: process.env.JWT_SECRET || 'fallback_secret',
  logLevel: process.env.LOG_LEVEL || 'info'
};