import { Injectable, NestMiddleware, Logger } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class SecurityMiddleware implements NestMiddleware {
  private readonly logger = new Logger(SecurityMiddleware.name);
  private helmetMiddleware: any;
  private rateLimitMiddleware: any;

  constructor(private configService: ConfigService) {
    this.initializeMiddleware();
  }

  private initializeMiddleware() {
    // Initialize Helmet middleware
    const helmetConfig = this.configService.get('security.helmet');
    this.helmetMiddleware = helmet(helmetConfig);

    // Initialize Rate Limiting middleware
    const rateLimitConfig = this.configService.get('security.rateLimit');
    this.rateLimitMiddleware = rateLimit(rateLimitConfig);

    this.logger.log('Security middleware initialized');
  }

  use(req: Request, res: Response, next: NextFunction) {
    // Apply Helmet security headers
    this.helmetMiddleware(req, res, (err: any) => {
      if (err) {
        this.logger.error('Helmet middleware error:', err);
        return next(err);
      }

      // Apply Rate Limiting
      this.rateLimitMiddleware(req, res, (rateLimitErr: any) => {
        if (rateLimitErr) {
          this.logger.warn(`Rate limit exceeded for IP: ${req.ip}`);
          return next(rateLimitErr);
        }

        // Add security headers manually if needed
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('X-Frame-Options', 'DENY');
        res.setHeader('X-XSS-Protection', '1; mode=block');
        res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');

        // Log security-related information
        if (process.env.NODE_ENV === 'development') {
          this.logger.debug(`Security middleware applied for ${req.method} ${req.path} from IP: ${req.ip}`);
        }

        next();
      });
    });
  }
}

@Injectable()
export class RequestLoggingMiddleware implements NestMiddleware {
  private readonly logger = new Logger(RequestLoggingMiddleware.name);

  use(req: Request, res: Response, next: NextFunction) {
    const { method, originalUrl, ip, headers } = req;
    const userAgent = headers['user-agent'] || '';
    const startTime = Date.now();

    // Log incoming request (excluding sensitive headers)
    const sanitizedHeaders = { ...headers };
    delete sanitizedHeaders.authorization;
    delete sanitizedHeaders.cookie;

    this.logger.log(`Incoming ${method} ${originalUrl} from ${ip} - User-Agent: ${userAgent}`);

    // Log response when finished
    res.on('finish', () => {
      const { statusCode } = res;
      const responseTime = Date.now() - startTime;
      
      this.logger.log(
        `${method} ${originalUrl} ${statusCode} - ${responseTime}ms - ${ip}`
      );

      // Log suspicious activity
      if (statusCode >= 400) {
        this.logger.warn(
          `Suspicious activity detected: ${method} ${originalUrl} returned ${statusCode} from ${ip}`
        );
      }
    });

    next();
  }
}