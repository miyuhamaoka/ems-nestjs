import { Module } from '@nestjs/common';
import { HealthController } from './controllers/health.controller';
import { SanitizationService } from './services/sanitization.service';

@Module({
  controllers: [HealthController],
  providers: [SanitizationService],
  exports: [SanitizationService],
})
export class CommonModule {}