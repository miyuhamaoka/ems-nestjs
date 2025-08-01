"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const config_1 = require("@nestjs/config");
const security_middleware_1 = require("../security.middleware");
describe('SecurityMiddleware', () => {
    let middleware;
    let configService;
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            providers: [
                security_middleware_1.SecurityMiddleware,
                {
                    provide: config_1.ConfigService,
                    useValue: {
                        get: jest.fn().mockImplementation((key) => {
                            if (key === 'security.helmet') {
                                return {
                                    contentSecurityPolicy: {
                                        directives: {
                                            defaultSrc: ["'self'"],
                                        },
                                    },
                                };
                            }
                            if (key === 'security.rateLimit') {
                                return {
                                    windowMs: 15 * 60 * 1000,
                                    max: 100,
                                };
                            }
                            return null;
                        }),
                    },
                },
            ],
        }).compile();
        middleware = module.get(security_middleware_1.SecurityMiddleware);
        configService = module.get(config_1.ConfigService);
    });
    it('should be defined', () => {
        expect(middleware).toBeDefined();
    });
    it('should initialize with config service', () => {
        expect(configService.get).toHaveBeenCalledWith('security.helmet');
        expect(configService.get).toHaveBeenCalledWith('security.rateLimit');
    });
});
describe('RequestLoggingMiddleware', () => {
    let middleware;
    let mockRequest;
    let mockResponse;
    let mockNext;
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            providers: [security_middleware_1.RequestLoggingMiddleware],
        }).compile();
        middleware = module.get(security_middleware_1.RequestLoggingMiddleware);
        mockRequest = {
            method: 'GET',
            originalUrl: '/test',
            ip: '127.0.0.1',
            headers: {
                'user-agent': 'test-agent',
            },
        };
        mockResponse = {
            on: jest.fn(),
            statusCode: 200,
        };
        mockNext = jest.fn();
    });
    it('should be defined', () => {
        expect(middleware).toBeDefined();
    });
    it('should call next function', () => {
        middleware.use(mockRequest, mockResponse, mockNext);
        expect(mockNext).toHaveBeenCalled();
    });
    it('should set up response listener', () => {
        middleware.use(mockRequest, mockResponse, mockNext);
        expect(mockResponse.on).toHaveBeenCalledWith('finish', expect.any(Function));
    });
});
//# sourceMappingURL=security.middleware.spec.js.map