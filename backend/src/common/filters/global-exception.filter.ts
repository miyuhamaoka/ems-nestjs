import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { QueryFailedError } from 'typeorm';

/**
 * Interface for standardized error response
 */
export interface ErrorResponse {
  success: false;
  error: {
    statusCode: number;
    errorCode: string;
    message: string;
    timestamp: string;
    path: string;
    details?: any;
  };
}

/**
 * Global exception filter that catches all exceptions and formats them consistently
 * Handles HTTP exceptions, database errors, and unexpected errors
 */
@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let errorResponse: ErrorResponse = {
      success: false,
      error: {
        statusCode: status,
        errorCode: 'INTERNAL_SERVER_ERROR',
        message: 'Internal server error',
        timestamp: new Date().toISOString(),
        path: request.url,
      },
    };

    // Handle HTTP exceptions (including our custom BusinessException)
    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
        const responseObj = exceptionResponse as any;
        
        errorResponse.error = {
          statusCode: status,
          errorCode: responseObj.errorCode || this.getErrorCodeFromStatus(status),
          message: responseObj.message || exception.message,
          timestamp: responseObj.timestamp || new Date().toISOString(),
          path: request.url,
          details: responseObj.details,
        };
      } else {
        errorResponse.error = {
          statusCode: status,
          errorCode: this.getErrorCodeFromStatus(status),
          message: typeof exceptionResponse === 'string' ? exceptionResponse : exception.message,
          timestamp: new Date().toISOString(),
          path: request.url,
        };
      }
    }
    // Handle TypeORM database errors
    else if (exception instanceof QueryFailedError) {
      status = HttpStatus.BAD_REQUEST;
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
    // Handle validation errors from class-validator
    else if (this.isValidationError(exception)) {
      status = HttpStatus.BAD_REQUEST;
      const validationError = exception as any;
      
      errorResponse.error = {
        statusCode: status,
        errorCode: 'VALIDATION_ERROR',
        message: 'Validation failed',
        timestamp: new Date().toISOString(),
        path: request.url,
        details: validationError.response?.message || validationError.message,
      };
    }
    // Handle unexpected errors
    else {
      const error = exception as Error;
      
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

    // Log the error for monitoring
    this.logError(exception, request, errorResponse);

    // Send the formatted error response
    response.status(status).json(errorResponse);
  }

  /**
   * Handle TypeORM database errors and convert them to user-friendly messages
   */
  private handleDatabaseError(error: QueryFailedError): { errorCode: string; message: string } {
    const errorMessage = error.message.toLowerCase();
    const errorCode = (error as any).code;

    // PostgreSQL error codes
    if (errorCode === '23505') { // unique_violation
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

    if (errorCode === '23503') { // foreign_key_violation
      return {
        errorCode: 'FOREIGN_KEY_VIOLATION',
        message: 'Referenced record does not exist',
      };
    }

    if (errorCode === '23502') { // not_null_violation
      return {
        errorCode: 'REQUIRED_FIELD_MISSING',
        message: 'Required field is missing',
      };
    }

    if (errorCode === '22001') { // string_data_right_truncation
      return {
        errorCode: 'DATA_TOO_LONG',
        message: 'Data exceeds maximum length',
      };
    }

    // PostgreSQL error handling
    if (errorMessage.includes('duplicate key value violates unique constraint')) {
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

    if (errorMessage.includes('violates foreign key constraint')) {
      return {
        errorCode: 'FOREIGN_KEY_VIOLATION',
        message: 'Referenced record does not exist',
      };
    }

    if (errorMessage.includes('null value in column') && errorMessage.includes('violates not-null constraint')) {
      return {
        errorCode: 'REQUIRED_FIELD_MISSING',
        message: 'Required field is missing',
      };
    }

    // Generic database error
    return {
      errorCode: 'DATABASE_ERROR',
      message: 'Database operation failed',
    };
  }

  /**
   * Check if the exception is a validation error
   */
  private isValidationError(exception: unknown): boolean {
    return (
      exception instanceof HttpException &&
      exception.getStatus() === HttpStatus.BAD_REQUEST &&
      (exception.getResponse() as any)?.message?.length > 0 &&
      Array.isArray((exception.getResponse() as any)?.message)
    );
  }

  /**
   * Get error code based on HTTP status
   */
  private getErrorCodeFromStatus(status: number): string {
    const statusCodeMap: Record<number, string> = {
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

  /**
   * Log error details for monitoring and debugging
   */
  private logError(exception: unknown, request: Request, errorResponse: ErrorResponse) {
    const { method, url, ip, headers } = request;
    const userAgent = headers['user-agent'] || 'Unknown';
    const { statusCode, errorCode, message } = errorResponse.error;

    // Create log context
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

    // Log based on severity
    if (statusCode >= 500) {
      // Server errors - log as error with full details
      this.logger.error(
        `Server Error: ${message}`,
        {
          ...logContext,
          stack: exception instanceof Error ? exception.stack : undefined,
          exception: process.env.NODE_ENV === 'development' ? exception : undefined,
        },
      );
    } else if (statusCode >= 400) {
      // Client errors - log as warning
      this.logger.warn(`Client Error: ${message}`, logContext);
    } else {
      // Other errors - log as info
      this.logger.log(`Request Error: ${message}`, logContext);
    }
  }
}