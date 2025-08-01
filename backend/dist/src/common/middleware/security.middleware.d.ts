import { NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { ConfigService } from '@nestjs/config';
export declare class SecurityMiddleware implements NestMiddleware {
    private configService;
    private readonly logger;
    private helmetMiddleware;
    private rateLimitMiddleware;
    constructor(configService: ConfigService);
    private initializeMiddleware;
    use(req: Request, res: Response, next: NextFunction): void;
}
export declare class RequestLoggingMiddleware implements NestMiddleware {
    private readonly logger;
    use(req: Request, res: Response, next: NextFunction): void;
}
