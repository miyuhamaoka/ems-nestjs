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
Object.defineProperty(exports, "__esModule", { value: true });
exports.DatabaseConfig = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const user_entity_1 = require("../auth/entities/user.entity");
const employee_entity_1 = require("../employees/entities/employee.entity");
const department_entity_1 = require("../departments/entities/department.entity");
const attendance_entity_1 = require("../attendance/entities/attendance.entity");
let DatabaseConfig = class DatabaseConfig {
    constructor(configService) {
        this.configService = configService;
    }
    createTypeOrmOptions() {
        const isProduction = this.configService.get('NODE_ENV') === 'production';
        const isDevelopment = this.configService.get('NODE_ENV') === 'development';
        return {
            type: 'postgres',
            host: this.configService.get('DB_HOST', 'localhost'),
            port: this.configService.get('DB_PORT', 5432),
            username: this.configService.get('DB_USERNAME', 'postgres'),
            password: this.configService.get('DB_PASSWORD', 'password'),
            database: this.configService.get('DB_DATABASE', 'employee_management'),
            entities: [user_entity_1.User, employee_entity_1.Employee, department_entity_1.Department, attendance_entity_1.Attendance],
            synchronize: isDevelopment,
            logging: isDevelopment ? 'all' : ['error', 'warn'],
            extra: {
                max: this.configService.get('DB_POOL_MAX', isProduction ? 20 : 10),
                min: this.configService.get('DB_POOL_MIN', isProduction ? 5 : 2),
                acquire: this.configService.get('DB_POOL_ACQUIRE', 60000),
                idle: this.configService.get('DB_POOL_IDLE', 10000),
                connectionTimeoutMillis: this.configService.get('DB_CONNECTION_TIMEOUT', 30000),
                query_timeout: this.configService.get('DB_QUERY_TIMEOUT', 30000),
                ...(isProduction && {
                    ssl: {
                        rejectUnauthorized: false,
                    },
                }),
            },
            cache: {
                type: 'database',
                duration: this.configService.get('DB_CACHE_DURATION', 30000),
            },
            migrations: ['dist/migrations/*.js'],
            migrationsRun: isProduction,
            migrationsTableName: 'migrations',
            maxQueryExecutionTime: this.configService.get('DB_SLOW_QUERY_THRESHOLD', 1000),
            retryAttempts: this.configService.get('DB_RETRY_ATTEMPTS', 3),
            retryDelay: this.configService.get('DB_RETRY_DELAY', 3000),
        };
    }
};
exports.DatabaseConfig = DatabaseConfig;
exports.DatabaseConfig = DatabaseConfig = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], DatabaseConfig);
//# sourceMappingURL=database.config.js.map