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
var SecurityMiddleware_1, RequestLoggingMiddleware_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.RequestLoggingMiddleware = exports.SecurityMiddleware = void 0;
const common_1 = require("@nestjs/common");
const helmet_1 = require("helmet");
const express_rate_limit_1 = require("express-rate-limit");
const config_1 = require("@nestjs/config");
let SecurityMiddleware = SecurityMiddleware_1 = class SecurityMiddleware {
    constructor(configService) {
        this.configService = configService;
        this.logger = new common_1.Logger(SecurityMiddleware_1.name);
        this.initializeMiddleware();
    }
    initializeMiddleware() {
        const helmetConfig = this.configService.get('security.helmet');
        this.helmetMiddleware = (0, helmet_1.default)(helmetConfig);
        const rateLimitConfig = this.configService.get('security.rateLimit');
        this.rateLimitMiddleware = (0, express_rate_limit_1.rateLimit)(rateLimitConfig);
        this.logger.log('Security middleware initialized');
    }
    use(req, res, next) {
        this.helmetMiddleware(req, res, (err) => {
            if (err) {
                this.logger.error('Helmet middleware error:', err);
                return next(err);
            }
            this.rateLimitMiddleware(req, res, (rateLimitErr) => {
                if (rateLimitErr) {
                    this.logger.warn(`Rate limit exceeded for IP: ${req.ip}`);
                    return next(rateLimitErr);
                }
                res.setHeader('X-Content-Type-Options', 'nosniff');
                res.setHeader('X-Frame-Options', 'DENY');
                res.setHeader('X-XSS-Protection', '1; mode=block');
                res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
                if (process.env.NODE_ENV === 'development') {
                    this.logger.debug(`Security middleware applied for ${req.method} ${req.path} from IP: ${req.ip}`);
                }
                next();
            });
        });
    }
};
exports.SecurityMiddleware = SecurityMiddleware;
exports.SecurityMiddleware = SecurityMiddleware = SecurityMiddleware_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], SecurityMiddleware);
let RequestLoggingMiddleware = RequestLoggingMiddleware_1 = class RequestLoggingMiddleware {
    constructor() {
        this.logger = new common_1.Logger(RequestLoggingMiddleware_1.name);
    }
    use(req, res, next) {
        const { method, originalUrl, ip, headers } = req;
        const userAgent = headers['user-agent'] || '';
        const startTime = Date.now();
        const sanitizedHeaders = { ...headers };
        delete sanitizedHeaders.authorization;
        delete sanitizedHeaders.cookie;
        this.logger.log(`Incoming ${method} ${originalUrl} from ${ip} - User-Agent: ${userAgent}`);
        res.on('finish', () => {
            const { statusCode } = res;
            const responseTime = Date.now() - startTime;
            this.logger.log(`${method} ${originalUrl} ${statusCode} - ${responseTime}ms - ${ip}`);
            if (statusCode >= 400) {
                this.logger.warn(`Suspicious activity detected: ${method} ${originalUrl} returned ${statusCode} from ${ip}`);
            }
        });
        next();
    }
};
exports.RequestLoggingMiddleware = RequestLoggingMiddleware;
exports.RequestLoggingMiddleware = RequestLoggingMiddleware = RequestLoggingMiddleware_1 = __decorate([
    (0, common_1.Injectable)()
], RequestLoggingMiddleware);
//# sourceMappingURL=security.middleware.js.map