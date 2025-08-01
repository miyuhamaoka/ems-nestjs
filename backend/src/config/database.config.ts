import { Injectable } from '@nestjs/common';
import { TypeOrmOptionsFactory, TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { User } from '../auth/entities/user.entity';
import { Employee } from '../employees/entities/employee.entity';
import { Department } from '../departments/entities/department.entity';
import { Attendance } from '../attendance/entities/attendance.entity';

@Injectable()
export class DatabaseConfig implements TypeOrmOptionsFactory {
  constructor(private configService: ConfigService) {}

  createTypeOrmOptions(): TypeOrmModuleOptions {
    const isProduction = this.configService.get('NODE_ENV') === 'production';
    const isDevelopment = this.configService.get('NODE_ENV') === 'development';

    return {
      type: 'postgres',
      host: this.configService.get('DB_HOST', 'localhost'),
      port: this.configService.get('DB_PORT', 5432),
      username: this.configService.get('DB_USERNAME', 'postgres'),
      password: this.configService.get('DB_PASSWORD', 'password'),
      database: this.configService.get('DB_DATABASE', 'employee_management'),
      entities: [User, Employee, Department, Attendance],
      
      // Database optimization settings
      synchronize: isDevelopment, // Never use in production
      logging: isDevelopment ? 'all' : ['error', 'warn'],
      
      // Connection pool settings for performance
      extra: {
        // Connection pool configuration
        max: this.configService.get('DB_POOL_MAX', isProduction ? 20 : 10),
        min: this.configService.get('DB_POOL_MIN', isProduction ? 5 : 2),
        acquire: this.configService.get('DB_POOL_ACQUIRE', 60000), // 60 seconds
        idle: this.configService.get('DB_POOL_IDLE', 10000), // 10 seconds
        
        // Connection timeout
        connectionTimeoutMillis: this.configService.get('DB_CONNECTION_TIMEOUT', 30000),
        
        // Query timeout
        query_timeout: this.configService.get('DB_QUERY_TIMEOUT', 30000),
        
        // SSL configuration for production
        ...(isProduction && {
          ssl: {
            rejectUnauthorized: false,
          },
        }),
      },
      
      // Performance optimizations
      cache: {
        type: 'database',
        duration: this.configService.get('DB_CACHE_DURATION', 30000), // 30 seconds
      },
      
      // Migration settings
      migrations: ['dist/migrations/*.js'],
      migrationsRun: isProduction,
      migrationsTableName: 'migrations',
      
      // CLI settings removed - not supported in newer TypeORM versions
      
      // Additional performance settings
      maxQueryExecutionTime: this.configService.get('DB_SLOW_QUERY_THRESHOLD', 1000), // Log slow queries
      
      // Retry configuration
      retryAttempts: this.configService.get('DB_RETRY_ATTEMPTS', 3),
      retryDelay: this.configService.get('DB_RETRY_DELAY', 3000),
    };
  }
}