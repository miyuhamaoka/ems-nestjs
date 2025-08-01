import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { createSuccessResponse } from '../interfaces/api-response.interface';
import { LoggerService } from '../services/logger.service';

interface HealthStatus {
  status: 'ok' | 'error';
  timestamp: string;
  uptime: number;
  memory: NodeJS.MemoryUsage;
  database: {
    status: 'connected' | 'disconnected';
    responseTime?: number;
  };
  environment: string;
  version: string;
  dependencies: {
    node: string;
    npm: string;
  };
}

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(
    private configService: ConfigService,
    @InjectDataSource() private dataSource: DataSource,
    private logger: LoggerService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Comprehensive health check endpoint' })
  @ApiResponse({ 
    status: 200, 
    description: 'Service health status',
    example: {
      success: true,
      data: {
        status: 'ok',
        timestamp: '2023-12-01T10:00:00.000Z',
        uptime: 3600,
        memory: {
          rss: 50331648,
          heapTotal: 20971520,
          heapUsed: 15728640,
          external: 1048576
        },
        database: {
          status: 'connected',
          responseTime: 5
        },
        environment: 'development',
        version: '1.0.0',
        dependencies: {
          node: '18.17.0',
          npm: '9.6.7'
        }
      }
    }
  })
  async check() {
    const startTime = Date.now();
    let dbStatus: 'connected' | 'disconnected' = 'disconnected';
    let dbResponseTime: number | undefined;

    try {
      // Test database connection
      await this.dataSource.query('SELECT 1');
      dbStatus = 'connected';
      dbResponseTime = Date.now() - startTime;
      
      this.logger.debug('Health check: Database connection successful', {
        responseTime: dbResponseTime
      });
    } catch (error) {
      dbStatus = 'disconnected';
      this.logger.error('Health check: Database connection failed', error.stack, {
        error: error.message
      });
    }

    const health: HealthStatus = {
      status: dbStatus === 'connected' ? 'ok' : 'error',
      timestamp: new Date().toISOString(),
      uptime: Math.floor(process.uptime()),
      memory: process.memoryUsage(),
      database: {
        status: dbStatus,
        ...(dbResponseTime && { responseTime: dbResponseTime })
      },
      environment: this.configService.get('NODE_ENV', 'development'),
      version: this.configService.get('npm_package_version', '1.0.0'),
      dependencies: {
        node: process.version,
        npm: process.env.npm_version || 'unknown'
      }
    };

    return createSuccessResponse(health);
  }

  @Get('ready')
  @ApiOperation({ summary: 'Readiness probe for Kubernetes' })
  @ApiResponse({ status: 200, description: 'Service is ready to accept traffic' })
  @ApiResponse({ status: 503, description: 'Service is not ready' })
  async ready() {
    try {
      // Check database connection
      await this.dataSource.query('SELECT 1');
      
      this.logger.debug('Readiness check: Service is ready');
      
      return createSuccessResponse({
        status: 'ready',
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      this.logger.error('Readiness check failed', error.stack);
      throw new Error('Service not ready: Database connection failed');
    }
  }

  @Get('live')
  @ApiOperation({ summary: 'Liveness probe for Kubernetes' })
  @ApiResponse({ status: 200, description: 'Service is alive' })
  async live() {
    this.logger.debug('Liveness check: Service is alive');
    
    return createSuccessResponse({
      status: 'alive',
      timestamp: new Date().toISOString(),
      uptime: Math.floor(process.uptime())
    });
  }

  @Get('metrics')
  @ApiOperation({ summary: 'Basic metrics endpoint' })
  @ApiResponse({ status: 200, description: 'Service metrics' })
  async metrics() {
    const memory = process.memoryUsage();
    const cpuUsage = process.cpuUsage();
    
    const metrics = {
      timestamp: new Date().toISOString(),
      uptime: Math.floor(process.uptime()),
      memory: {
        rss: Math.round(memory.rss / 1024 / 1024), // MB
        heapTotal: Math.round(memory.heapTotal / 1024 / 1024), // MB
        heapUsed: Math.round(memory.heapUsed / 1024 / 1024), // MB
        external: Math.round(memory.external / 1024 / 1024), // MB
        heapUsedPercentage: Math.round((memory.heapUsed / memory.heapTotal) * 100)
      },
      cpu: {
        user: cpuUsage.user,
        system: cpuUsage.system
      },
      process: {
        pid: process.pid,
        version: process.version,
        platform: process.platform,
        arch: process.arch
      }
    };

    this.logger.debug('Metrics requested', { metrics });
    
    return createSuccessResponse(metrics);
  }
}