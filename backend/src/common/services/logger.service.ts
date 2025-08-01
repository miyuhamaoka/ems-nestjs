import { Injectable, LoggerService as NestLoggerService } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export enum LogLevel {
  ERROR = 0,
  WARN = 1,
  INFO = 2,
  DEBUG = 3,
  VERBOSE = 4,
}

export interface LogContext {
  userId?: number;
  requestId?: string;
  ip?: string;
  userAgent?: string;
  method?: string;
  url?: string;
  statusCode?: number;
  responseTime?: number;
  [key: string]: any;
}

@Injectable()
export class LoggerService implements NestLoggerService {
  private readonly logLevel: LogLevel;
  private readonly isProduction: boolean;

  constructor(private configService: ConfigService) {
    this.logLevel = this.getLogLevel();
    this.isProduction = this.configService.get('NODE_ENV') === 'production';
  }

  private getLogLevel(): LogLevel {
    const level = this.configService.get('LOG_LEVEL', 'info').toLowerCase();
    switch (level) {
      case 'error': return LogLevel.ERROR;
      case 'warn': return LogLevel.WARN;
      case 'info': return LogLevel.INFO;
      case 'debug': return LogLevel.DEBUG;
      case 'verbose': return LogLevel.VERBOSE;
      default: return LogLevel.INFO;
    }
  }

  private shouldLog(level: LogLevel): boolean {
    return level <= this.logLevel;
  }

  private formatMessage(level: string, message: string, context?: LogContext): string {
    const timestamp = new Date().toISOString();
    const logEntry = {
      timestamp,
      level: level.toUpperCase(),
      message,
      ...(context && { context }),
      ...(this.isProduction && { 
        service: 'employee-management-backend',
        version: process.env.npm_package_version || '1.0.0'
      })
    };

    return JSON.stringify(logEntry);
  }

  private writeLog(level: string, message: string, context?: LogContext): void {
    const formattedMessage = this.formatMessage(level, message, context);
    
    if (this.isProduction) {
      // In production, write to stdout/stderr for log aggregation
      if (level === 'error') {
        process.stderr.write(formattedMessage + '\n');
      } else {
        process.stdout.write(formattedMessage + '\n');
      }
    } else {
      // In development, use console with colors
      const colors = {
        error: '\x1b[31m', // Red
        warn: '\x1b[33m',  // Yellow
        info: '\x1b[36m',  // Cyan
        debug: '\x1b[35m', // Magenta
        verbose: '\x1b[37m' // White
      };
      const reset = '\x1b[0m';
      const color = colors[level] || colors.info;
      
      console.log(`${color}[${level.toUpperCase()}]${reset} ${message}`, context || '');
    }
  }

  error(message: string, trace?: string, context?: LogContext): void {
    if (!this.shouldLog(LogLevel.ERROR)) return;
    
    const errorContext = {
      ...context,
      ...(trace && { trace })
    };
    
    this.writeLog('error', message, errorContext);
  }

  warn(message: string, context?: LogContext): void {
    if (!this.shouldLog(LogLevel.WARN)) return;
    this.writeLog('warn', message, context);
  }

  log(message: string, context?: LogContext): void {
    if (!this.shouldLog(LogLevel.INFO)) return;
    this.writeLog('info', message, context);
  }

  debug(message: string, context?: LogContext): void {
    if (!this.shouldLog(LogLevel.DEBUG)) return;
    this.writeLog('debug', message, context);
  }

  verbose(message: string, context?: LogContext): void {
    if (!this.shouldLog(LogLevel.VERBOSE)) return;
    this.writeLog('verbose', message, context);
  }

  // Structured logging methods
  logRequest(method: string, url: string, statusCode: number, responseTime: number, context?: LogContext): void {
    const requestContext: LogContext = {
      method,
      url,
      statusCode,
      responseTime,
      ...context
    };

    const level = statusCode >= 500 ? 'error' : statusCode >= 400 ? 'warn' : 'info';
    const message = `${method} ${url} ${statusCode} - ${responseTime}ms`;
    
    this[level](message, requestContext);
  }

  logAuth(action: string, userId?: number, success: boolean = true, context?: LogContext): void {
    const authContext: LogContext = {
      action,
      userId,
      success,
      ...context
    };

    const message = `Auth ${action}: ${success ? 'SUCCESS' : 'FAILED'}${userId ? ` (User: ${userId})` : ''}`;
    this.log(message, authContext);
  }

  logDatabase(operation: string, table: string, duration: number, context?: LogContext): void {
    const dbContext: LogContext = {
      operation,
      table,
      duration,
      ...context
    };

    const level = duration > 1000 ? 'warn' : 'debug';
    const message = `DB ${operation} on ${table} - ${duration}ms`;
    
    this[level](message, dbContext);
  }

  logSecurity(event: string, severity: 'low' | 'medium' | 'high', context?: LogContext): void {
    const securityContext: LogContext = {
      event,
      severity,
      ...context
    };

    const level = severity === 'high' ? 'error' : severity === 'medium' ? 'warn' : 'info';
    const message = `SECURITY [${severity.toUpperCase()}]: ${event}`;
    
    this[level](message, securityContext);
  }

  logPerformance(operation: string, duration: number, threshold: number = 1000, context?: LogContext): void {
    if (duration <= threshold) return;

    const perfContext: LogContext = {
      operation,
      duration,
      threshold,
      ...context
    };

    this.warn(`PERFORMANCE: ${operation} took ${duration}ms (threshold: ${threshold}ms)`, perfContext);
  }

  logError(error: Error, context?: LogContext): void {
    const errorContext: LogContext = {
      name: error.name,
      message: error.message,
      stack: error.stack,
      ...context
    };

    this.error(`Unhandled error: ${error.message}`, error.stack, errorContext);
  }
}