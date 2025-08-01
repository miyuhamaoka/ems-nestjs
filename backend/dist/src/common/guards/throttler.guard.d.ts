import { ExecutionContext } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import { Request } from 'express';
export declare class CustomThrottlerGuard extends ThrottlerGuard {
    protected getTracker(req: Request): Promise<string>;
    protected throwThrottlingException(context: ExecutionContext): Promise<void>;
    protected shouldSkip(context: ExecutionContext): Promise<boolean>;
}
