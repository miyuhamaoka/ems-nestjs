import { LoggerService as NestLoggerService } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
export declare enum LogLevel {
    ERROR = 0,
    WARN = 1,
    INFO = 2,
    DEBUG = 3,
    VERBOSE = 4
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
export declare class LoggerService implements NestLoggerService {
    private configService;
    private readonly logLevel;
    private readonly isProduction;
    constructor(configService: ConfigService);
    private getLogLevel;
    private shouldLog;
    private formatMessage;
    private writeLog;
    error(message: string, trace?: string, context?: LogContext): void;
    warn(message: string, context?: LogContext): void;
    log(message: string, context?: LogContext): void;
    debug(message: string, context?: LogContext): void;
    verbose(message: string, context?: LogContext): void;
    logRequest(method: string, url: string, statusCode: number, responseTime: number, context?: LogContext): void;
    logAuth(action: string, userId?: number, success?: boolean, context?: LogContext): void;
    logDatabase(operation: string, table: string, duration: number, context?: LogContext): void;
    logSecurity(event: string, severity: 'low' | 'medium' | 'high', context?: LogContext): void;
    logPerformance(operation: string, duration: number, threshold?: number, context?: LogContext): void;
    logError(error: Error, context?: LogContext): void;
}
