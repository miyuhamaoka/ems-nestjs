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
exports.LoggingInterceptor = void 0;
const common_1 = require("@nestjs/common");
const operators_1 = require("rxjs/operators");
const sanitization_service_1 = require("../services/sanitization.service");
const logger_service_1 = require("../services/logger.service");
let LoggingInterceptor = class LoggingInterceptor {
    constructor(logger, sanitizationService) {
        this.logger = logger;
        this.sanitizationService = sanitizationService;
    }
    intercept(context, next) {
        const request = context.switchToHttp().getRequest();
        const response = context.switchToHttp().getResponse();
        const { method, url, ip, headers } = request;
        const startTime = Date.now();
        const userAgent = headers['user-agent'] || '';
        const userId = request.user?.id;
        const requestId = Array.isArray(headers['x-request-id'])
            ? headers['x-request-id'][0]
            : headers['x-request-id'] || this.generateRequestId();
        response.setHeader('X-Request-ID', requestId);
        const sanitizedBody = this.sanitizationService.sanitizeForLogging(request.body);
        const sanitizedQuery = this.sanitizationService.sanitizeForLogging(request.query);
        const logContext = {
            requestId,
            userId,
            ip,
            userAgent,
            method,
            url,
            body: sanitizedBody,
            query: sanitizedQuery,
        };
        this.logger.debug(`Request started: ${method} ${url}`, logContext);
        return next.handle().pipe((0, operators_1.tap)((data) => {
            const responseTime = Date.now() - startTime;
            const { statusCode } = response;
            const sanitizedResponse = this.sanitizationService.sanitizeForLogging(data);
            const responseContext = {
                ...logContext,
                statusCode,
                responseTime,
                response: sanitizedResponse,
            };
            this.logger.logRequest(method, url, statusCode, responseTime, responseContext);
            if (responseTime > 1000) {
                this.logger.logPerformance(`${method} ${url}`, responseTime, 1000, responseContext);
            }
        }), (0, operators_1.catchError)((error) => {
            const responseTime = Date.now() - startTime;
            const statusCode = error.status || 500;
            const sanitizedError = this.sanitizationService.sanitizeForLogging({
                message: error.message,
                stack: error.stack,
                name: error.name,
            });
            const errorContext = {
                ...logContext,
                statusCode,
                responseTime,
                error: sanitizedError,
            };
            this.logger.logRequest(method, url, statusCode, responseTime, errorContext);
            this.logger.error(`Request failed: ${method} ${url}`, error.stack, errorContext);
            if (statusCode === 401 || statusCode === 403) {
                this.logger.logSecurity(`Unauthorized access attempt: ${method} ${url}`, 'medium', errorContext);
            }
            throw error;
        }));
    }
    generateRequestId() {
        return Math.random().toString(36).substring(2, 15) +
            Math.random().toString(36).substring(2, 15);
    }
};
exports.LoggingInterceptor = LoggingInterceptor;
exports.LoggingInterceptor = LoggingInterceptor = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [logger_service_1.LoggerService,
        sanitization_service_1.SanitizationService])
], LoggingInterceptor);
//# sourceMappingURL=logging.interceptor.js.map