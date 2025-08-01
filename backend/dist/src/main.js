"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const swagger_1 = require("@nestjs/swagger");
const config_1 = require("@nestjs/config");
const app_module_1 = require("./app.module");
const global_exception_filter_1 = require("./common/filters/global-exception.filter");
const response_interceptor_1 = require("./common/interceptors/response.interceptor");
const validation_pipe_1 = require("./common/pipes/validation.pipe");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    const configService = app.get(config_1.ConfigService);
    const helmetConfig = configService.get('security.helmet');
    const rateLimitConfig = configService.get('security.rateLimit');
    app.useGlobalFilters(new global_exception_filter_1.GlobalExceptionFilter());
    app.useGlobalInterceptors(new response_interceptor_1.ResponseInterceptor());
    app.useGlobalPipes(new validation_pipe_1.EnhancedValidationPipe());
    const corsConfig = configService.get('security.cors');
    app.enableCors(corsConfig);
    const config = new swagger_1.DocumentBuilder()
        .setTitle('Employee Management System API')
        .setDescription('A comprehensive Employee Management System API built with NestJS. ' +
        'Features include user authentication with JWT, employee CRUD operations, ' +
        'department management, and attendance tracking.')
        .setVersion('1.0.0')
        .addBearerAuth({
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: 'Enter JWT token',
        in: 'header',
    }, 'JWT-auth')
        .addTag('Authentication', 'User authentication and authorization')
        .addTag('Employees', 'Employee management operations')
        .addTag('Departments', 'Department management operations')
        .addTag('Attendance', 'Attendance tracking and management')
        .addServer('http://localhost:3001', 'Development server')
        .build();
    const document = swagger_1.SwaggerModule.createDocument(app, config);
    swagger_1.SwaggerModule.setup('api', app, document);
    const port = process.env.PORT || 3001;
    await app.listen(port);
    console.log(`🚀 Application is running on: http://localhost:${port}`);
    console.log(`📚 Swagger documentation: http://localhost:${port}/api`);
    console.log(`❤️ Health check: http://localhost:${port}/health`);
}
bootstrap();
//# sourceMappingURL=main.js.map