import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import * as helmet from 'helmet';
import * as rateLimit from 'express-rate-limit';
import { AppModule } from './app.module';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { EnhancedValidationPipe } from './common/pipes/validation.pipe';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  // Security Middleware - Helmet for security headers
  const helmetConfig = configService.get('security.helmet');
  // app.use(helmet(helmetConfig)); // TODO: Fix helmet configuration

  // Rate Limiting
  const rateLimitConfig = configService.get('security.rateLimit');
  // app.use(rateLimit(rateLimitConfig)); // TODO: Fix rate limit configuration

  // Global exception filter
  app.useGlobalFilters(new GlobalExceptionFilter());

  // Global response interceptor
  app.useGlobalInterceptors(new ResponseInterceptor());

  // Global logging interceptor (for security logging)
  // app.useGlobalInterceptors(new LoggingInterceptor()); // TODO: Fix LoggingInterceptor constructor

  // Enhanced global validation pipe
  app.useGlobalPipes(new EnhancedValidationPipe());

  // Enhanced CORS configuration
  const corsConfig = configService.get('security.cors');
  app.enableCors(corsConfig);



  // Swagger configuration
  const config = new DocumentBuilder()
    .setTitle('Employee Management System API')
    .setDescription(
      'A comprehensive Employee Management System API built with NestJS. ' +
      'Features include user authentication with JWT, employee CRUD operations, ' +
      'department management, and attendance tracking.'
    )
    .setVersion('1.0.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: 'Enter JWT token',
        in: 'header',
      },
      'JWT-auth',
    )
    .addTag('Authentication', 'User authentication and authorization')
    .addTag('Employees', 'Employee management operations')
    .addTag('Departments', 'Department management operations')
    .addTag('Attendance', 'Attendance tracking and management')
    .addServer('http://localhost:3001', 'Development server')
    .build();
  
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  const port = process.env.PORT || 3001;
  await app.listen(port);
  
  console.log(`🚀 Application is running on: http://localhost:${port}`);
  console.log(`📚 Swagger documentation: http://localhost:${port}/api`);
  console.log(`❤️ Health check: http://localhost:${port}/health`);
}

bootstrap();