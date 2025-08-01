"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const request = require("supertest");
const app_module_1 = require("../src/app.module");
const common_1 = require("@nestjs/common");
const global_exception_filter_1 = require("../src/common/filters/global-exception.filter");
describe('AuthController (e2e)', () => {
    let app;
    let authToken;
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
    describe('User Registration', () => {
        it('/auth/register (POST) should register a new user', () => {
            const registerDto = {
                email: 'test@example.com',
                password: 'Test123!',
                firstName: 'Test',
                lastName: 'User'
            };
            return request(app.getHttpServer())
                .post('/auth/register')
                .send(registerDto)
                .expect(201)
                .expect((res) => {
                expect(res.body.success).toBe(true);
                expect(res.body.data.user.email).toBe(registerDto.email);
                expect(res.body.data.user.firstName).toBe(registerDto.firstName);
                expect(res.body.data.access_token).toBeDefined();
            });
        });
        it('/auth/register (POST) should fail with invalid email', () => {
            const registerDto = {
                email: 'invalid-email',
                password: 'Test123!',
                firstName: 'Test',
                lastName: 'User'
            };
            return request(app.getHttpServer())
                .post('/auth/register')
                .send(registerDto)
                .expect(400)
                .expect((res) => {
                expect(res.body.success).toBe(false);
                expect(res.body.error.statusCode).toBe(400);
            });
        });
        it('/auth/register (POST) should fail with weak password', () => {
            const registerDto = {
                email: 'test2@example.com',
                password: '123',
                firstName: 'Test',
                lastName: 'User'
            };
            return request(app.getHttpServer())
                .post('/auth/register')
                .send(registerDto)
                .expect(400)
                .expect((res) => {
                expect(res.body.success).toBe(false);
                expect(res.body.error.statusCode).toBe(400);
            });
        });
    });
    describe('User Login', () => {
        beforeEach(async () => {
            const registerDto = {
                email: 'login-test@example.com',
                password: 'Test123!',
                firstName: 'Login',
                lastName: 'Test'
            };
            await request(app.getHttpServer())
                .post('/auth/register')
                .send(registerDto);
        });
        it('/auth/login (POST) should login with valid credentials', () => {
            const loginDto = {
                email: 'login-test@example.com',
                password: 'Test123!'
            };
            return request(app.getHttpServer())
                .post('/auth/login')
                .send(loginDto)
                .expect(200)
                .expect((res) => {
                expect(res.body.success).toBe(true);
                expect(res.body.data.user.email).toBe(loginDto.email);
                expect(res.body.data.access_token).toBeDefined();
                authToken = res.body.data.access_token;
            });
        });
        it('/auth/login (POST) should fail with invalid credentials', () => {
            const loginDto = {
                email: 'login-test@example.com',
                password: 'WrongPassword'
            };
            return request(app.getHttpServer())
                .post('/auth/login')
                .send(loginDto)
                .expect(401)
                .expect((res) => {
                expect(res.body.success).toBe(false);
                expect(res.body.error.statusCode).toBe(401);
            });
        });
        it('/auth/login (POST) should fail with non-existent user', () => {
            const loginDto = {
                email: 'nonexistent@example.com',
                password: 'Test123!'
            };
            return request(app.getHttpServer())
                .post('/auth/login')
                .send(loginDto)
                .expect(401)
                .expect((res) => {
                expect(res.body.success).toBe(false);
                expect(res.body.error.statusCode).toBe(401);
            });
        });
    });
    describe('Profile Access', () => {
        beforeEach(async () => {
            const registerDto = {
                email: 'profile-test@example.com',
                password: 'Test123!',
                firstName: 'Profile',
                lastName: 'Test'
            };
            const registerResponse = await request(app.getHttpServer())
                .post('/auth/register')
                .send(registerDto);
            authToken = registerResponse.body.data.access_token;
        });
        it('/auth/profile (GET) should return user profile with valid token', () => {
            return request(app.getHttpServer())
                .get('/auth/profile')
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200)
                .expect((res) => {
                expect(res.body.success).toBe(true);
                expect(res.body.data.email).toBe('profile-test@example.com');
                expect(res.body.data.firstName).toBe('Profile');
            });
        });
        it('/auth/profile (GET) should fail without token', () => {
            return request(app.getHttpServer())
                .get('/auth/profile')
                .expect(401)
                .expect((res) => {
                expect(res.body.success).toBe(false);
                expect(res.body.error.statusCode).toBe(401);
            });
        });
        it('/auth/profile (GET) should fail with invalid token', () => {
            return request(app.getHttpServer())
                .get('/auth/profile')
                .set('Authorization', 'Bearer invalid-token')
                .expect(401)
                .expect((res) => {
                expect(res.body.success).toBe(false);
                expect(res.body.error.statusCode).toBe(401);
            });
        });
    });
});
//# sourceMappingURL=auth.e2e-spec.js.map