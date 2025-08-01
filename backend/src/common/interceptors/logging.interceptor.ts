import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { Request, Response } from 'express';
import { SanitizationService } from '../services/sanitization.service';
import { LoggerService } from '../services/logger.service';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  constructor(
    private readonly logger: LoggerService,
    private readonly sanitizationService: SanitizationService,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest<Request>();
    const response = context.switchToHttp().getResponse<Response>();
    const { method, url, ip, headers } = request;
    
    const startTime = Date.now();
    const userAgent = headers['user-agent'] || '';
    const userId = (request as any).user?.id;
    const requestId = Array.isArray(headers['x-request-id']) 
      ? headers['x-request-id'][0] 
      : headers['x-request-id'] || this.generateRequestId();

    // Add request ID to response headers
    response.setHeader('X-Request-ID', requestId);

    // Sanitize request data for logging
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

    // Log request start
    this.logger.debug(`Request started: ${method} ${url}`, logContext);

    return next.handle().pipe(
      tap((data) => {
        const responseTime = Date.now() - startTime;
        const { statusCode } = response;

        // Sanitize response data for logging
        const sanitizedResponse = this.sanitizationService.sanitizeForLogging(data);

        const responseContext = {
          ...logContext,
          statusCode,
          responseTime,
          response: sanitizedResponse,
        };

        // Log successful response
        this.logger.logRequest(method, url, statusCode, responseTime, responseContext);

        // Log performance issues
        if (responseTime > 1000) {
          this.logger.logPerformance(`${method} ${url}`, responseTime, 1000, responseContext);
        }
      }),
      catchError((error) => {
        const responseTime = Date.now() - startTime;
        const statusCode = error.status || 500;

        // Sanitize error for logging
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

        // Log error response
        this.logger.logRequest(method, url, statusCode, responseTime, errorContext);
        this.logger.error(`Request failed: ${method} ${url}`, error.stack, errorContext);

        // Log security events for suspicious activities
        if (statusCode === 401 || statusCode === 403) {
          this.logger.logSecurity(`Unauthorized access attempt: ${method} ${url}`, 'medium', errorContext);
        }

        throw error;
      })
    );
  }

  private generateRequestId(): string {
    return Math.random().toString(36).substring(2, 15) + 
           Math.random().toString(36).substring(2, 15);
  }
}