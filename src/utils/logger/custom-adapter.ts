import { ILogger, LoggerConfig, LogLevel, LogMetadata } from "../../types/logger.types";

export class CustomLoggerAdapter implements ILogger {
  private readonly config: Readonly<LoggerConfig>;
  // Record to store log levels as key-value pairs
  private readonly logLevels: Readonly<Record<LogLevel, number>> = {
    error: 0,
    warn: 1,
    info: 2,
    debug: 3,
    verbose: 4
  } as const; // 'as const' makes it deeply readonly

  // Record for storing log counters - demonstrates Record usage
  private logCounts: Record<LogLevel, number> = {
    error: 0,
    warn: 0,
    info: 0,
    debug: 0,
    verbose: 0
  };

  constructor(config: LoggerConfig) {
    this.config = Object.freeze(config);
  }

  private shouldLog(level: LogLevel): boolean {
    return this.logLevels[level] <= this.logLevels[this.config.logLevel];
  }

  private formatMessage(level: LogLevel, message: string, meta: LogMetadata = {}): string {
    const timestamp = new Date().toISOString();
    const service = this.config.service ?? 'custom-service';
    
    // Merge metadata using Record principles
    const logEntry: Record<string, any> = {
      timestamp,
      level,
      service,
      message,
      ...meta // Spread operator works well with Record types
    };

    return JSON.stringify(logEntry);
  }

  private writeLog(level: LogLevel, formattedMessage: string): void {
    // Increment counter using Record key access
    this.logCounts[level]++;

    // Console output if enabled
    if (this.config.enableConsole ?? (this.config.nodeEnv !== 'production')) {
      console.log(formattedMessage);
    }

    // File output (simplified - in real implementation, use fs)
    // This is where you'd implement your file writing logic
  }

  info(message: string, meta: LogMetadata = {}): void {
    if (this.shouldLog('info')) {
      const formatted = this.formatMessage('info', message, meta);
      this.writeLog('info', formatted);
    }
  }

  error(message: string, meta: LogMetadata = {}): void {
    if (this.shouldLog('error')) {
      const formatted = this.formatMessage('error', message, meta);
      this.writeLog('error', formatted);
    }
  }

  warn(message: string, meta: LogMetadata = {}): void {
    if (this.shouldLog('warn')) {
      const formatted = this.formatMessage('warn', message, meta);
      this.writeLog('warn', formatted);
    }
  }

  debug(message: string, meta: LogMetadata = {}): void {
    if (this.shouldLog('debug')) {
      const formatted = this.formatMessage('debug', message, meta);
      this.writeLog('debug', formatted);
    }
  }

  verbose(message: string, meta: LogMetadata = {}): void {
    if (this.shouldLog('verbose')) {
      const formatted = this.formatMessage('verbose', message, meta);
      this.writeLog('verbose', formatted);
    }
  }

  // Additional method to get log statistics - demonstrates Record usage
  getLogStats(): Readonly<Record<LogLevel, number>> {
    return Object.freeze({ ...this.logCounts });
  }
}