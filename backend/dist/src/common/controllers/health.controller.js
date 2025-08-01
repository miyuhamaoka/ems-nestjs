"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.HealthController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const api_response_interface_1 = require("../interfaces/api-response.interface");
const logger_service_1 = require("../services/logger.service");
let HealthController = class HealthController {
    constructor(configService, dataSource, logger) {
        this.configService = configService;
        this.dataSource = dataSource;
        this.logger = logger;
    }
    async check() {
        const startTime = Date.now();
        let dbStatus = 'disconnected';
        let dbResponseTime;
        try {
            await this.dataSource.query('SELECT 1');
            dbStatus = 'connected';
            dbResponseTime = Date.now() - startTime;
            this.logger.debug('Health check: Database connection successful', {
                responseTime: dbResponseTime
            });
        }
        catch (error) {
            dbStatus = 'disconnected';
            this.logger.error('Health check: Database connection failed', error.stack, {
                error: error.message
            });
        }
        const health = {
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
        return (0, api_response_interface_1.createSuccessResponse)(health);
    }
    async ready() {
        try {
            await this.dataSource.query('SELECT 1');
            this.logger.debug('Readiness check: Service is ready');
            return (0, api_response_interface_1.createSuccessResponse)({
                status: 'ready',
                timestamp: new Date().toISOString()
            });
        }
        catch (error) {
            this.logger.error('Readiness check failed', error.stack);
            throw new Error('Service not ready: Database connection failed');
        }
    }
    async live() {
        this.logger.debug('Liveness check: Service is alive');
        return (0, api_response_interface_1.createSuccessResponse)({
            status: 'alive',
            timestamp: new Date().toISOString(),
            uptime: Math.floor(process.uptime())
        });
    }
    async metrics() {
        const memory = process.memoryUsage();
        const cpuUsage = process.cpuUsage();
        const metrics = {
            timestamp: new Date().toISOString(),
            uptime: Math.floor(process.uptime()),
            memory: {
                rss: Math.round(memory.rss / 1024 / 1024),
                heapTotal: Math.round(memory.heapTotal / 1024 / 1024),
                heapUsed: Math.round(memory.heapUsed / 1024 / 1024),
                external: Math.round(memory.external / 1024 / 1024),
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
        return (0, api_response_interface_1.createSuccessResponse)(metrics);
    }
};
exports.HealthController = HealthController;
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'Comprehensive health check endpoint' }),
    (0, swagger_1.ApiResponse)({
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
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], HealthController.prototype, "check", null);
__decorate([
    (0, common_1.Get)('ready'),
    (0, swagger_1.ApiOperation)({ summary: 'Readiness probe for Kubernetes' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Service is ready to accept traffic' }),
    (0, swagger_1.ApiResponse)({ status: 503, description: 'Service is not ready' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], HealthController.prototype, "ready", null);
__decorate([
    (0, common_1.Get)('live'),
    (0, swagger_1.ApiOperation)({ summary: 'Liveness probe for Kubernetes' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Service is alive' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], HealthController.prototype, "live", null);
__decorate([
    (0, common_1.Get)('metrics'),
    (0, swagger_1.ApiOperation)({ summary: 'Basic metrics endpoint' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Service metrics' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], HealthController.prototype, "metrics", null);
exports.HealthController = HealthController = __decorate([
    (0, swagger_1.ApiTags)('Health'),
    (0, common_1.Controller)('health'),
    __param(1, (0, typeorm_1.InjectDataSource)()),
    __metadata("design:paramtypes", [config_1.ConfigService,
        typeorm_2.DataSource,
        logger_service_1.LoggerService])
], HealthController);
//# sourceMappingURL=health.controller.js.map