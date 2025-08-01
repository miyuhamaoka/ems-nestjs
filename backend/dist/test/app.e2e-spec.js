"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const request = require("supertest");
const app_module_1 = require("../src/app.module");
const common_1 = require("@nestjs/common");
const global_exception_filter_1 = require("../src/common/filters/global-exception.filter");
describe('AppController (e2e)', () => {
    let app;
    beforeEach(async () => {
        const moduleFixture = await testing_1.Test.createTestingModule({
            imports: [app_module_1.AppModule],
        }).compile();
        app = moduleFixture.createNestApplication();
        app.useGlobalPipes(new common_1.ValidationPipe({
            whitelist: true,
            forbidNonWhitelisted: true,
            transform: true,
        }));
        app.useGlobalFilters(new global_exception_filter_1.GlobalExceptionFilter());
        await app.init();
    });
    afterEach(async () => {
        await app.close();
    });
    describe('Health Check', () => {
        it('/health (GET)', () => {
            return request(app.getHttpServer())
                .get('/health')
                .expect(200)
                .expect((res) => {
                expect(res.body.status).toBe('ok');
                expect(res.body.timestamp).toBeDefined();
                expect(res.body.uptime).toBeDefined();
            });
        });
        it('/health/db (GET)', () => {
            return request(app.getHttpServer())
                .get('/health/db')
                .expect(200)
                .expect((res) => {
                expect(res.body.status).toBe('ok');
                expect(res.body.database).toBe('connected');
            });
        });
    });
    describe('API Documentation', () => {
        it('/api-docs (GET) should be accessible', () => {
            return request(app.getHttpServer())
                .get('/api-docs')
                .expect(200);
        });
    });
    describe('Error Handling', () => {
        it('should return 404 for non-existent routes', () => {
            return request(app.getHttpServer())
                .get('/non-existent-route')
                .expect(404)
                .expect((res) => {
                expect(res.body.success).toBe(false);
                expect(res.body.error.statusCode).toBe(404);
            });
        });
    });
});
//# sourceMappingURL=app.e2e-spec.js.map