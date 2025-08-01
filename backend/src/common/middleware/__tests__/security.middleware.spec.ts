import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { SecurityMiddleware, RequestLoggingMiddleware } from '../security.middleware';
import { Request, Response, NextFunction } from 'express';

describe('SecurityMiddleware', () => {
  let middleware: SecurityMiddleware;
  let configService: ConfigService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SecurityMiddleware,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn().mockImplementation((key: string) => {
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

    middleware = module.get<SecurityMiddleware>(SecurityMiddleware);
    configService = module.get<ConfigService>(ConfigService);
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
  let middleware: RequestLoggingMiddleware;
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [RequestLoggingMiddleware],
    }).compile();

    middleware = module.get<RequestLoggingMiddleware>(RequestLoggingMiddleware);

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
    middleware.use(mockRequest as Request, mockResponse as Response, mockNext);
    expect(mockNext).toHaveBeenCalled();
  });

  it('should set up response listener', () => {
    middleware.use(mockRequest as Request, mockResponse as Response, mockNext);
    expect(mockResponse.on).toHaveBeenCalledWith('finish', expect.any(Function));
  });
});