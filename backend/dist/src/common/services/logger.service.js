"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LoggerService = exports.LogLevel = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
var LogLevel;
(function (LogLevel) {
    LogLevel[LogLevel["ERROR"] = 0] = "ERROR";
    LogLevel[LogLevel["WARN"] = 1] = "WARN";
    LogLevel[LogLevel["INFO"] = 2] = "INFO";
    LogLevel[LogLevel["DEBUG"] = 3] = "DEBUG";
    LogLevel[LogLevel["VERBOSE"] = 4] = "VERBOSE";
})(LogLevel || (exports.LogLevel = LogLevel = {}));
let LoggerService = class LoggerService {
    constructor(configService) {
        this.configService = configService;
        this.logLevel = this.getLogLevel();
        this.isProduction = this.configService.get('NODE_ENV') === 'production';
    }
    getLogLevel() {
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
    shouldLog(level) {
        return level <= this.logLevel;
    }
    formatMessage(level, message, context) {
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
    writeLog(level, message, context) {
        const formattedMessage = this.formatMessage(level, message, context);
        if (this.isProduction) {
            if (level === 'error') {
                process.stderr.write(formattedMessage + '\n');
            }
            else {
                process.stdout.write(formattedMessage + '\n');
            }
        }
        else {
            const colors = {
                error: '\x1b[31m',
                warn: '\x1b[33m',
                info: '\x1b[36m',
                debug: '\x1b[35m',
                verbose: '\x1b[37m'
            };
            const reset = '\x1b[0m';
            const color = colors[level] || colors.info;
            console.log(`${color}[${level.toUpperCase()}]${reset} ${message}`, context || '');
        }
    }
    error(message, trace, context) {
        if (!this.shouldLog(LogLevel.ERROR))
            return;
        const errorContext = {
            ...context,
            ...(trace && { trace })
        };
        this.writeLog('error', message, errorContext);
    }
    warn(message, context) {
        if (!this.shouldLog(LogLevel.WARN))
            return;
        this.writeLog('warn', message, context);
    }
    log(message, context) {
        if (!this.shouldLog(LogLevel.INFO))
            return;
        this.writeLog('info', message, context);
    }
    debug(message, context) {
        if (!this.shouldLog(LogLevel.DEBUG))
            return;
        this.writeLog('debug', message, context);
    }
    verbose(message, context) {
        if (!this.shouldLog(LogLevel.VERBOSE))
            return;
        this.writeLog('verbose', message, context);
    }
    logRequest(method, url, statusCode, responseTime, context) {
        const requestContext = {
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
    logAuth(action, userId, success = true, context) {
        const authContext = {
            action,
            userId,
            success,
            ...context
        };
        const message = `Auth ${action}: ${success ? 'SUCCESS' : 'FAILED'}${userId ? ` (User: ${userId})` : ''}`;
        this.log(message, authContext);
    }
    logDatabase(operation, table, duration, context) {
        const dbContext = {
            operation,
            table,
            duration,
            ...context
        };
        const level = duration > 1000 ? 'warn' : 'debug';
        const message = `DB ${operation} on ${table} - ${duration}ms`;
        this[level](message, dbContext);
    }
    logSecurity(event, severity, context) {
        const securityContext = {
            event,
            severity,
            ...context
        };
        const level = severity === 'high' ? 'error' : severity === 'medium' ? 'warn' : 'info';
        const message = `SECURITY [${severity.toUpperCase()}]: ${event}`;
        this[level](message, securityContext);
    }
    logPerformance(operation, duration, threshold = 1000, context) {
        if (duration <= threshold)
            return;
        const perfContext = {
            operation,
            duration,
            threshold,
            ...context
        };
        this.warn(`PERFORMANCE: ${operation} took ${duration}ms (threshold: ${threshold}ms)`, perfContext);
    }
    logError(error, context) {
        const errorContext = {
            name: error.name,
            message: error.message,
            stack: error.stack,
            ...context
        };
        this.error(`Unhandled error: ${error.message}`, error.stack, errorContext);
    }
};
exports.LoggerService = LoggerService;
exports.LoggerService = LoggerService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], LoggerService);
//# sourceMappingURL=logger.service.js.map