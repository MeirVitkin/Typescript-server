import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: process.env.PORT || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  loggerImplementation: process.env.LOGGER_TYPE as 'winston' | 'custom' | undefined,
  mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/professional_app',
  externalApiBaseUrl: process.env.EXTERNAL_API_BASE_URL || 'https://jsonplaceholder.typicode.com',
  jwtSecret: process.env.JWT_SECRET || 'fallback_secret',
  logLevel: (process.env.LOG_LEVEL || 'info') as 'error' | 'warn' | 'info' | 'debug' | 'verbose',
  serviceName: process.env.SERVICE_NAME,
  enableConsoleLogging: process.env.ENABLE_CONSOLE_LOGGING === 'true',
  logDirectory: process.env.LOG_DIRECTORY,
}as const;