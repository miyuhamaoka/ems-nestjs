"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var GlobalExceptionFilter_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.GlobalExceptionFilter = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("typeorm");
let GlobalExceptionFilter = GlobalExceptionFilter_1 = class GlobalExceptionFilter {
    constructor() {
        this.logger = new common_1.Logger(GlobalExceptionFilter_1.name);
    }
    catch(exception, host) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse();
        const request = ctx.getRequest();
        let status = common_1.HttpStatus.INTERNAL_SERVER_ERROR;
        let errorResponse = {
            success: false,
            error: {
                statusCode: status,
                errorCode: 'INTERNAL_SERVER_ERROR',
                message: 'Internal server error',
                timestamp: new Date().toISOString(),
                path: request.url,
            },
        };
        if (exception instanceof common_1.HttpException) {
            status = exception.getStatus();
            const exceptionResponse = exception.getResponse();
            if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
                const responseObj = exceptionResponse;
                errorResponse.error = {
                    statusCode: status,
                    errorCode: responseObj.errorCode || this.getErrorCodeFromStatus(status),
                    message: responseObj.message || exception.message,
                    timestamp: responseObj.timestamp || new Date().toISOString(),
                    path: request.url,
                    details: responseObj.details,
                };
            }
            else {
                errorResponse.error = {
                    statusCode: status,
                    errorCode: this.getErrorCodeFromStatus(status),
                    message: typeof exceptionResponse === 'string' ? exceptionResponse : exception.message,
                    timestamp: new Date().toISOString(),
                    path: request.url,
                };
            }
        }
        else if (exception instanceof typeorm_1.QueryFailedError) {
            status = common_1.HttpStatus.BAD_REQUEST;
            const dbError = this.handleDatabaseError(exception);
            errorResponse.error = {
                statusCode: status,
                errorCode: dbError.errorCode,
                message: dbError.message,
                timestamp: new Date().toISOString(),
                path: request.url,
                details: process.env.NODE_ENV === 'development' ? {
                    query: exception.query,
                    parameters: exception.parameters,
                } : undefined,
            };
        }
        else if (this.isValidationError(exception)) {
            status = common_1.HttpStatus.BAD_REQUEST;
            const validationError = exception;
            errorResponse.error = {
                statusCode: status,
                errorCode: 'VALIDATION_ERROR',
                message: 'Validation failed',
                timestamp: new Date().toISOString(),
                path: request.url,
                details: validationError.response?.message || validationError.message,
            };
        }
        else {
            const error = exception;
            errorResponse.error = {
                statusCode: status,
                errorCode: 'INTERNAL_SERVER_ERROR',
                message: process.env.NODE_ENV === 'production'
                    ? 'Internal server error'
                    : error.message || 'Unknown error occurred',
                timestamp: new Date().toISOString(),
                path: request.url,
                details: process.env.NODE_ENV === 'development' ? {
                    stack: error.stack,
                    name: error.name,
                } : undefined,
            };
        }
        this.logError(exception, request, errorResponse);
        response.status(status).json(errorResponse);
    }
    handleDatabaseError(error) {
        const errorMessage = error.message.toLowerCase();
        const errorCode = error.code;
        if (errorCode === '23505') {
            if (errorMessage.includes('email')) {
                return {
                    errorCode: 'DUPLICATE_EMAIL',
                    message: 'Email address already exists',
                };
            }
            if (errorMessage.includes('name')) {
                return {
                    errorCode: 'DUPLICATE_NAME',
                    message: 'Name already exists',
                };
            }
            return {
                errorCode: 'DUPLICATE_ENTRY',
                message: 'Duplicate entry detected',
            };
        }
        if (errorCode === '23503') {
            return {
                errorCode: 'FOREIGN_KEY_VIOLATION',
                message: 'Referenced record does not exist',
            };
        }
        if (errorCode === '23502') {
            return {
                errorCode: 'REQUIRED_FIELD_MISSING',
                message: 'Required field is missing',
            };
        }
        if (errorCode === '22001') {
            return {
                errorCode: 'DATA_TOO_LONG',
                message: 'Data exceeds maximum length',
            };
        }
        if (errorMessage.includes('unique constraint failed')) {
            if (errorMessage.includes('email')) {
                return {
                    errorCode: 'DUPLICATE_EMAIL',
                    message: 'Email address already exists',
                };
            }
            return {
                errorCode: 'DUPLICATE_ENTRY',
                message: 'Duplicate entry detected',
            };
        }
        if (errorMessage.includes('foreign key constraint failed')) {
            return {
                errorCode: 'FOREIGN_KEY_VIOLATION',
                message: 'Referenced record does not exist',
            };
        }
        if (errorMessage.includes('not null constraint failed')) {
            return {
                errorCode: 'REQUIRED_FIELD_MISSING',
                message: 'Required field is missing',
            };
        }
        return {
            errorCode: 'DATABASE_ERROR',
            message: 'Database operation failed',
        };
    }
    isValidationError(exception) {
        return (exception instanceof common_1.HttpException &&
            exception.getStatus() === common_1.HttpStatus.BAD_REQUEST &&
            exception.getResponse()?.message?.length > 0 &&
            Array.isArray(exception.getResponse()?.message));
    }
    getErrorCodeFromStatus(status) {
        const statusCodeMap = {
            400: 'BAD_REQUEST',
            401: 'UNAUTHORIZED',
            403: 'FORBIDDEN',
            404: 'NOT_FOUND',
            405: 'METHOD_NOT_ALLOWED',
            409: 'CONFLICT',
            422: 'UNPROCESSABLE_ENTITY',
            429: 'TOO_MANY_REQUESTS',
            500: 'INTERNAL_SERVER_ERROR',
            502: 'BAD_GATEWAY',
            503: 'SERVICE_UNAVAILABLE',
            504: 'GATEWAY_TIMEOUT',
        };
        return statusCodeMap[status] || 'UNKNOWN_ERROR';
    }
    logError(exception, request, errorResponse) {
        const { method, url, ip, headers } = request;
        const userAgent = headers['user-agent'] || 'Unknown';
        const { statusCode, errorCode, message } = errorResponse.error;
        const logContext = {
            method,
            url,
            ip,
            userAgent,
            statusCode,
            errorCode,
            message,
            timestamp: errorResponse.error.timestamp,
        };
        if (statusCode >= 500) {
            this.logger.error(`Server Error: ${message}`, {
                ...logContext,
                stack: exception instanceof Error ? exception.stack : undefined,
                exception: process.env.NODE_ENV === 'development' ? exception : undefined,
            });
        }
        else if (statusCode >= 400) {
            this.logger.warn(`Client Error: ${message}`, logContext);
        }
        else {
            this.logger.log(`Request Error: ${message}`, logContext);
        }
    }
};
exports.GlobalExceptionFilter = GlobalExceptionFilter;
exports.GlobalExceptionFilter = GlobalExceptionFilter = GlobalExceptionFilter_1 = __decorate([
    (0, common_1.Catch)()
], GlobalExceptionFilter);
//# sourceMappingURL=global-exception.filter.js.map