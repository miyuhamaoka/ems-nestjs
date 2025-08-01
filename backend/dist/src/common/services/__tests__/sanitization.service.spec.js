"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const sanitization_service_1 = require("../sanitization.service");
describe('SanitizationService', () => {
    let service;
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            providers: [sanitization_service_1.SanitizationService],
        }).compile();
        service = module.get(sanitization_service_1.SanitizationService);
    });
    it('should be defined', () => {
        expect(service).toBeDefined();
    });
    describe('sanitizeHtml', () => {
        it('should remove HTML tags', () => {
            const input = '<script>alert("xss")</script>Hello World';
            const result = service.sanitizeHtml(input);
            expect(result).toBe('Hello World');
        });
        it('should handle null/undefined input', () => {
            expect(service.sanitizeHtml(null)).toBeNull();
            expect(service.sanitizeHtml(undefined)).toBeUndefined();
        });
        it('should handle non-string input', () => {
            expect(service.sanitizeHtml(123)).toBe(123);
        });
    });
    describe('sanitizeText', () => {
        it('should remove null bytes and control characters', () => {
            const input = 'Hello\x00World\x01Test';
            const result = service.sanitizeText(input);
            expect(result).toBe('HelloWorldTest');
        });
        it('should trim whitespace', () => {
            const input = '  Hello World  ';
            const result = service.sanitizeText(input);
            expect(result).toBe('Hello World');
        });
    });
    describe('sanitizeEmail', () => {
        it('should convert to lowercase and remove invalid characters', () => {
            const input = 'TEST@EXAMPLE.COM!@#';
            const result = service.sanitizeEmail(input);
            expect(result).toBe('test@example.com');
        });
        it('should preserve valid email characters', () => {
            const input = 'user.name+tag@example-domain.com';
            const result = service.sanitizeEmail(input);
            expect(result).toBe('user.nametag@example-domain.com');
        });
    });
    describe('sanitizePhone', () => {
        it('should remove invalid characters from phone number', () => {
            const input = '+1 (555) 123-4567 ext 123';
            const result = service.sanitizePhone(input);
            expect(result).toBe('+1 (555) 123-4567  123');
        });
        it('should preserve valid phone characters', () => {
            const input = '+1-555-123-4567';
            const result = service.sanitizePhone(input);
            expect(result).toBe('+1-555-123-4567');
        });
    });
    describe('sanitizeSqlInput', () => {
        it('should remove SQL injection patterns', () => {
            const input = "'; DROP TABLE users; --";
            const result = service.sanitizeSqlInput(input);
            expect(result).toBe('');
        });
        it('should remove SELECT statements', () => {
            const input = 'test OR 1=1 SELECT * FROM users';
            const result = service.sanitizeSqlInput(input);
            expect(result).toBe('test');
        });
        it('should preserve safe input', () => {
            const input = 'John Doe';
            const result = service.sanitizeSqlInput(input);
            expect(result).toBe('John Doe');
        });
    });
    describe('sanitizeForLogging', () => {
        it('should redact sensitive fields', () => {
            const input = {
                username: 'john',
                password: 'secret123',
                token: 'jwt-token',
                data: 'safe-data',
            };
            const result = service.sanitizeForLogging(input);
            expect(result.username).toBe('john');
            expect(result.password).toBe('[REDACTED]');
            expect(result.token).toBe('[REDACTED]');
            expect(result.data).toBe('safe-data');
        });
        it('should handle nested objects', () => {
            const input = {
                user: {
                    name: 'john',
                    credentials: {
                        password: 'secret',
                        apiKey: 'key123',
                    },
                },
            };
            const result = service.sanitizeForLogging(input);
            expect(result.user.name).toBe('john');
            expect(result.user.credentials.password).toBe('[REDACTED]');
            expect(result.user.credentials.apiKey).toBe('[REDACTED]');
        });
        it('should handle arrays', () => {
            const input = {
                users: [
                    { name: 'john', password: 'secret1' },
                    { name: 'jane', password: 'secret2' },
                ],
            };
            const result = service.sanitizeForLogging(input);
            expect(result.users[0].name).toBe('john');
            expect(result.users[0].password).toBe('[REDACTED]');
            expect(result.users[1].name).toBe('jane');
            expect(result.users[1].password).toBe('[REDACTED]');
        });
    });
    describe('sanitizeObject', () => {
        it('should sanitize string values in object', () => {
            const input = {
                name: '  John\x00Doe  ',
                age: 30,
                active: true,
            };
            const result = service.sanitizeObject(input);
            expect(result.name).toBe('JohnDoe');
            expect(result.age).toBe(30);
            expect(result.active).toBe(true);
        });
        it('should handle nested objects and arrays', () => {
            const input = {
                user: {
                    name: '  Test\x01User  ',
                    tags: ['  tag1\x00  ', '  tag2  '],
                },
            };
            const result = service.sanitizeObject(input);
            expect(result.user.name).toBe('TestUser');
            expect(result.user.tags[0]).toBe('tag1');
            expect(result.user.tags[1]).toBe('tag2');
        });
    });
});
//# sourceMappingURL=sanitization.service.spec.js.map