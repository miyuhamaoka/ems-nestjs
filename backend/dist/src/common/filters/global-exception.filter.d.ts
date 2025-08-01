import { ExceptionFilter, ArgumentsHost } from '@nestjs/common';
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
export declare class GlobalExceptionFilter implements ExceptionFilter {
    private readonly logger;
    catch(exception: unknown, host: ArgumentsHost): void;
    private handleDatabaseError;
    private isValidationError;
    private getErrorCodeFromStatus;
    private logError;
}
