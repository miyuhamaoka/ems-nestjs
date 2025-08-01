import { NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { SanitizationService } from '../services/sanitization.service';
import { LoggerService } from '../services/logger.service';
export declare class LoggingInterceptor implements NestInterceptor {
    private readonly logger;
    private readonly sanitizationService;
    constructor(logger: LoggerService, sanitizationService: SanitizationService);
    intercept(context: ExecutionContext, next: CallHandler): Observable<any>;
    private generateRequestId;
}
