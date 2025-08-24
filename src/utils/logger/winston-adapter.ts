import winston from 'winston';
import { ILogger, LogMetadata, LoggerConfig } from '../../types/logger.types';

export class WinstonAdapter implements ILogger {
  // Readonly ensures the winston instance cannot be reassigned
  private readonly winston: winston.Logger;
  private readonly config: Readonly<LoggerConfig>;

  constructor(config: LoggerConfig) {
    // Readonly prevents accidental modification of config
    this.config = Object.freeze(config);
    
    this.winston = winston.createLogger({
      level: config.logLevel,
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.errors({ stack: true }),
        winston.format.json()
      ),
      defaultMeta: { 
        service: config.service ?? 'default-service' // Using nullish coalescing for optional
      },
      transports: [
        new winston.transports.File({ 
          filename: `${config.logDirectory ?? 'logs'}/error.log`, 
          level: 'error' 
        }),
        new winston.transports.File({ 
          filename: `${config.logDirectory ?? 'logs'}/combined.log` 
        }),
      ],
    });

    // Optional console transport
    if (config.enableConsole ?? (config.nodeEnv !== 'production')) {
      this.winston.add(new winston.transports.Console({
        format: winston.format.simple()
      }));
    }
  }

  info(message: string, meta: LogMetadata = {}): void {
    this.winston.info(message, meta);
  }

  error(message: string, meta: LogMetadata = {}): void {
    this.winston.error(message, meta);
  }

  warn(message: string, meta: LogMetadata = {}): void {
    this.winston.warn(message, meta);
  }

  debug(message: string, meta: LogMetadata = {}): void {
    this.winston.debug(message, meta);
  }

  verbose(message: string, meta: LogMetadata = {}): void {
    this.winston.verbose(message, meta);
  }
}