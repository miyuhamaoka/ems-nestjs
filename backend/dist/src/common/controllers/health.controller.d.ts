import { ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';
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
export declare class HealthController {
    private configService;
    private dataSource;
    private logger;
    constructor(configService: ConfigService, dataSource: DataSource, logger: LoggerService);
    check(): Promise<import("../interfaces/api-response.interface").ApiResponse<HealthStatus>>;
    ready(): Promise<import("../interfaces/api-response.interface").ApiResponse<{
        status: string;
        timestamp: string;
    }>>;
    live(): Promise<import("../interfaces/api-response.interface").ApiResponse<{
        status: string;
        timestamp: string;
        uptime: number;
    }>>;
    metrics(): Promise<import("../interfaces/api-response.interface").ApiResponse<{
        timestamp: string;
        uptime: number;
        memory: {
            rss: number;
            heapTotal: number;
            heapUsed: number;
            external: number;
            heapUsedPercentage: number;
        };
        cpu: {
            user: number;
            system: number;
        };
        process: {
            pid: number;
            version: string;
            platform: NodeJS.Platform;
            arch: NodeJS.Architecture;
        };
    }>>;
}
export {};
