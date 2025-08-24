export type LogLevel = 'error' | 'warn' | 'info' | 'debug' | 'verbose';

// Record creates a type with string keys and any values for metadata
export interface LogMetadata extends Record<string, any> {
  requestId?: string;
  userId?: string;
  timestamp?: string;
}

// Base interface that all logger implementations must follow
export interface ILogger {
  info(message: string, meta?: LogMetadata): void;
  error(message: string, meta?: LogMetadata): void;
  warn(message: string, meta?: LogMetadata): void;
  debug(message: string, meta?: LogMetadata): void;
  verbose(message: string, meta?: LogMetadata): void;
}

// Configuration interface with optional properties
export interface LoggerConfig {
  logLevel: LogLevel;
  nodeEnv: string;
  service?: string; 
  enableConsole?: boolean; 
  logDirectory?: string;
}

// Transport configuration using Record for flexible key-value pairs
export interface TransportConfig extends Record<string, any> {
  type: 'file' | 'console' | 'http';
  level?: LogLevel;
  filename?: string;
  format?: string;
}

// Logger factory options - some properties are optional
export interface LoggerFactoryOptions {
  config: LoggerConfig;
  customTransports?: TransportConfig[];
  enableMetrics?: boolean; 
}