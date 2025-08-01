"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const common_1 = require("@nestjs/common");
const global_exception_filter_1 = require("../global-exception.filter");
const business_exception_1 = require("../../exceptions/business.exception");
describe('GlobalExceptionFilter', () => {
    let filter;
    let mockResponse;
    let mockRequest;
    let mockArgumentsHost;
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            providers: [global_exception_filter_1.GlobalExceptionFilter],
        }).compile();
        filter = module.get(global_exception_filter_1.GlobalExceptionFilter);
        mockResponse = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn().mockReturnThis(),
        };
        mockRequest = {
            url: '/test-endpoint',
            method: 'GET',
            ip: '127.0.0.1',
            headers: {
                'user-agent': 'test-agent',
            },
        };
        mockArgumentsHost = {
            switchToHttp: jest.fn().mockReturnValue({
                getResponse: () => mockResponse,
                getRequest: () => mockRequest,
            }),
        };
    });
    it('should be defined', () => {
        expect(filter).toBeDefined();
    });
    it('should handle BusinessException correctly', () => {
        const exception = new business_exception_1.UserNotFoundException(123);
        filter.catch(exception, mockArgumentsHost);
        expect(mockResponse.status).toHaveBeenCalledWith(common_1.HttpStatus.NOT_FOUND);
        expect(mockResponse.json).toHaveBeenCalledWith({
            success: false,
            error: {
                statusCode: common_1.HttpStatus.NOT_FOUND,
                errorCode: 'USER_NOT_FOUND',
                message: 'User with ID 123 not found',
                timestamp: expect.any(String),
                path: '/test-endpoint',
                details: { userId: 123 },
            },
        });
    });
    it('should handle generic HttpException correctly', () => {
        const exception = new common_1.HttpException('Bad Request', common_1.HttpStatus.BAD_REQUEST);
        filter.catch(exception, mockArgumentsHost);
        expect(mockResponse.status).toHaveBeenCalledWith(common_1.HttpStatus.BAD_REQUEST);
        expect(mockResponse.json).toHaveBeenCalledWith({
            success: false,
            error: {
                statusCode: common_1.HttpStatus.BAD_REQUEST,
                errorCode: 'BAD_REQUEST',
                message: 'Bad Request',
                timestamp: expect.any(String),
                path: '/test-endpoint',
            },
        });
    });
    it('should handle unexpected errors correctly', () => {
        const exception = new Error('Unexpected error');
        filter.catch(exception, mockArgumentsHost);
        expect(mockResponse.status).toHaveBeenCalledWith(common_1.HttpStatus.INTERNAL_SERVER_ERROR);
        expect(mockResponse.json).toHaveBeenCalledWith({
            success: false,
            error: {
                statusCode: common_1.HttpStatus.INTERNAL_SERVER_ERROR,
                errorCode: 'INTERNAL_SERVER_ERROR',
                message: expect.any(String),
                timestamp: expect.any(String),
                path: '/test-endpoint',
                details: expect.any(Object),
            },
        });
    });
});
//# sourceMappingURL=global-exception.filter.spec.js.map