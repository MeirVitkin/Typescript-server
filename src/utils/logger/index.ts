import { LoggerFactory, LoggerFactoryConfig } from './factory';
import { ILogger } from '../../types/logger.types';
import { config } from '../../config/config'; // Your existing config file

// Map your existing config to logger config
const loggerConfig: Readonly<LoggerFactoryConfig> = {
  logLevel: config.logLevel,
  nodeEnv: config.nodeEnv,
  service: config.serviceName, 
  enableConsole: config.enableConsoleLogging, 
  logDirectory: config.logDirectory, 
  implementation: config.loggerImplementation ?? 'winston'
} as const;

// Create and export the logger instance
export const logger: ILogger = LoggerFactory.create(loggerConfig);

// Export factory for advanced usage
export { LoggerFactory } from './factory';
export type { ILogger, LogMetadata, LogLevel } from '../../types/logger.types';
