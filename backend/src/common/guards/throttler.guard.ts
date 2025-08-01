import { Injectable, ExecutionContext } from '@nestjs/common';
import { ThrottlerGuard, ThrottlerException } from '@nestjs/throttler';
import { Request } from 'express';

@Injectable()
export class CustomThrottlerGuard extends ThrottlerGuard {
  protected async getTracker(req: Request): Promise<string> {
    // Use IP address as the tracker
    return req.ip;
  }

  protected async throwThrottlingException(context: ExecutionContext): Promise<void> {
    const request = context.switchToHttp().getRequest<Request>();
    
    // Log throttling attempt
    console.warn(`Rate limit exceeded for IP: ${request.ip} on ${request.method} ${request.path}`);
    
    throw new ThrottlerException('Too many requests. Please try again later.');
  }

  protected async shouldSkip(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    
    // Skip rate limiting for health checks
    if (request.path === '/health' || request.path === '/health/db') {
      return true;
    }

    // Skip for development environment if needed
    if (process.env.NODE_ENV === 'development' && process.env.SKIP_RATE_LIMIT === 'true') {
      return true;
    }

    return false;
  }
}