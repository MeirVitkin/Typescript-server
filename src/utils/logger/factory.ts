import { WinstonAdapter } from './winston-adapter';
import { CustomLoggerAdapter } from './custom-adapter';
import { ILogger, LoggerConfig } from '../../types/logger.types';

// Using 'satisfies' to ensure type safety while preserving literal types
export type LoggerType = 'winston' | 'custom';

// Record type for logger constructors - demonstrates advanced Record usage
type LoggerConstructors = Record<LoggerType, new (config: LoggerConfig) => ILogger>;

// The 'satisfies' operator ensures this object matches LoggerConstructors
// while preserving the exact literal types of the keys
const loggerImplementations = {
  winston: WinstonAdapter,
  custom: CustomLoggerAdapter
} satisfies LoggerConstructors;

export interface LoggerFactoryConfig extends LoggerConfig {
  implementation?: LoggerType;
}

export abstract class LoggerFactory {
  // Static method to create logger instances
  static create(config: LoggerFactoryConfig): ILogger {
    const implementation = config.implementation ?? 'winston';
    
    // TypeScript knows this is safe because of the 'satisfies' constraint
    const LoggerClass = loggerImplementations[implementation];
    
    return new LoggerClass(config);
  }

  // Method to get available implementations - returns readonly array
  static getAvailableImplementations(): readonly LoggerType[] {
    return Object.keys(loggerImplementations) as LoggerType[];
  }
}