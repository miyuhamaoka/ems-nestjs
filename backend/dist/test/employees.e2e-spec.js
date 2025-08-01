"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const request = require("supertest");
const app_module_1 = require("../src/app.module");
const common_1 = require("@nestjs/common");
const global_exception_filter_1 = require("../src/common/filters/global-exception.filter");
describe('EmployeesController (e2e)', () => {
    let app;
    let authToken;
    let departmentId;
    let employeeId;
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
        const registerDto = {
            email: 'employee-test@example.com',
            password: 'Test123!',
            firstName: 'Employee',
            lastName: 'Test',
            role: 'admin'
        };
        const registerResponse = await request(app.getHttpServer())
            .post('/auth/register')
            .send(registerDto);
        authToken = registerResponse.body.data.access_token;
        const departmentDto = {
            name: 'Test Department',
            description: 'Department for employee testing'
        };
        const departmentResponse = await request(app.getHttpServer())
            .post('/departments')
            .set('Authorization', `Bearer ${authToken}`)
            .send(departmentDto);
        departmentId = departmentResponse.body.data.id;
    });
    afterEach(async () => {
        await app.close();
    });
    describe('Employee CRUD Operations', () => {
        it('/employees (POST) should create a new employee', () => {
            const createEmployeeDto = {
                firstName: 'John',
                lastName: 'Doe',
                email: 'john.doe@example.com',
                phone: '123-456-7890',
                position: 'Developer',
                hireDate: '2024-01-01',
                salary: 75000,
                departmentId: departmentId
            };
            return request(app.getHttpServer())
                .post('/employees')
                .set('Authorization', `Bearer ${authToken}`)
                .send(createEmployeeDto)
                .expect(201)
                .expect((res) => {
                expect(res.body.success).toBe(true);
                expect(res.body.data.firstName).toBe(createEmployeeDto.firstName);
                expect(res.body.data.email).toBe(createEmployeeDto.email);
                expect(res.body.data.departmentId).toBe(departmentId);
                employeeId = res.body.data.id;
            });
        });
        it('/employees (GET) should return list of employees', async () => {
            const createEmployeeDto = {
                firstName: 'Jane',
                lastName: 'Smith',
                email: 'jane.smith@example.com',
                phone: '123-456-7891',
                position: 'Designer',
                hireDate: '2024-01-02',
                departmentId: departmentId
            };
            await request(app.getHttpServer())
                .post('/employees')
                .set('Authorization', `Bearer ${authToken}`)
                .send(createEmployeeDto);
            return request(app.getHttpServer())
                .get('/employees')
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200)
                .expect((res) => {
                expect(res.body.success).toBe(true);
                expect(Array.isArray(res.body.data)).toBe(true);
                expect(res.body.data.length).toBeGreaterThan(0);
            });
        });
        it('/employees/:id (GET) should return specific employee', async () => {
            const createEmployeeDto = {
                firstName: 'Bob',
                lastName: 'Johnson',
                email: 'bob.johnson@example.com',
                phone: '123-456-7892',
                position: 'Manager',
                hireDate: '2024-01-03',
                departmentId: departmentId
            };
            const createResponse = await request(app.getHttpServer())
                .post('/employees')
                .set('Authorization', `Bearer ${authToken}`)
                .send(createEmployeeDto);
            const createdEmployeeId = createResponse.body.data.id;
            return request(app.getHttpServer())
                .get(`/employees/${createdEmployeeId}`)
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200)
                .expect((res) => {
                expect(res.body.success).toBe(true);
                expect(res.body.data.id).toBe(createdEmployeeId);
                expect(res.body.data.firstName).toBe(createEmployeeDto.firstName);
            });
        });
        it('/employees/:id (PUT) should update employee', async () => {
            const createEmployeeDto = {
                firstName: 'Alice',
                lastName: 'Brown',
                email: 'alice.brown@example.com',
                phone: '123-456-7893',
                position: 'Developer',
                hireDate: '2024-01-04',
                departmentId: departmentId
            };
            const createResponse = await request(app.getHttpServer())
                .post('/employees')
                .set('Authorization', `Bearer ${authToken}`)
                .send(createEmployeeDto);
            const createdEmployeeId = createResponse.body.data.id;
            const updateEmployeeDto = {
                firstName: 'Alice Updated',
                position: 'Senior Developer'
            };
            return request(app.getHttpServer())
                .put(`/employees/${createdEmployeeId}`)
                .set('Authorization', `Bearer ${authToken}`)
                .send(updateEmployeeDto)
                .expect(200)
                .expect((res) => {
                expect(res.body.success).toBe(true);
                expect(res.body.data.firstName).toBe(updateEmployeeDto.firstName);
                expect(res.body.data.position).toBe(updateEmployeeDto.position);
            });
        });
        it('/employees/:id (DELETE) should delete employee', async () => {
            const createEmployeeDto = {
                firstName: 'Charlie',
                lastName: 'Wilson',
                email: 'charlie.wilson@example.com',
                phone: '123-456-7894',
                position: 'Tester',
                hireDate: '2024-01-05',
                departmentId: departmentId
            };
            const createResponse = await request(app.getHttpServer())
                .post('/employees')
                .set('Authorization', `Bearer ${authToken}`)
                .send(createEmployeeDto);
            const createdEmployeeId = createResponse.body.data.id;
            return request(app.getHttpServer())
                .delete(`/employees/${createdEmployeeId}`)
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200)
                .expect((res) => {
                expect(res.body.success).toBe(true);
            });
        });
    });
    describe('Employee Search and Filtering', () => {
        beforeEach(async () => {
            const employees = [
                {
                    firstName: 'Search',
                    lastName: 'Test1',
                    email: 'search.test1@example.com',
                    phone: '123-456-7895',
                    position: 'Developer',
                    hireDate: '2024-01-06',
                    departmentId: departmentId
                },
                {
                    firstName: 'Search',
                    lastName: 'Test2',
                    email: 'search.test2@example.com',
                    phone: '123-456-7896',
                    position: 'Designer',
                    hireDate: '2024-01-07',
                    departmentId: departmentId
                }
            ];
            for (const employee of employees) {
                await request(app.getHttpServer())
                    .post('/employees')
                    .set('Authorization', `Bearer ${authToken}`)
                    .send(employee);
            }
        });
        it('/employees (GET) should support search by name', () => {
            return request(app.getHttpServer())
                .get('/employees?search=Search')
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200)
                .expect((res) => {
                expect(res.body.success).toBe(true);
                expect(res.body.data.length).toBeGreaterThanOrEqual(2);
                expect(res.body.data.every(emp => emp.firstName.includes('Search'))).toBe(true);
            });
        });
        it('/employees (GET) should support pagination', () => {
            return request(app.getHttpServer())
                .get('/employees?page=1&limit=1')
                .set('Authorization', `Bearer ${authToken}`)
                .expect(200)
                .expect((res) => {
                expect(res.body.success).toBe(true);
                expect(res.body.data.length).toBeLessThanOrEqual(1);
                expect(res.body.meta).toBeDefined();
                expect(res.body.meta.page).toBe(1);
                expect(res.body.meta.limit).toBe(1);
            });
        });
    });
    describe('Employee Validation', () => {
        it('/employees (POST) should fail with invalid email', () => {
            const createEmployeeDto = {
                firstName: 'Invalid',
                lastName: 'Email',
                email: 'invalid-email',
                phone: '123-456-7897',
                position: 'Developer',
                hireDate: '2024-01-08',
                departmentId: departmentId
            };
            return request(app.getHttpServer())
                .post('/employees')
                .set('Authorization', `Bearer ${authToken}`)
                .send(createEmployeeDto)
                .expect(400)
                .expect((res) => {
                expect(res.body.success).toBe(false);
                expect(res.body.error.statusCode).toBe(400);
            });
        });
        it('/employees (POST) should fail with missing required fields', () => {
            const createEmployeeDto = {
                firstName: 'Missing',
                email: 'missing.fields@example.com'
            };
            return request(app.getHttpServer())
                .post('/employees')
                .set('Authorization', `Bearer ${authToken}`)
                .send(createEmployeeDto)
                .expect(400)
                .expect((res) => {
                expect(res.body.success).toBe(false);
                expect(res.body.error.statusCode).toBe(400);
            });
        });
    });
    describe('Authorization', () => {
        it('/employees (GET) should require authentication', () => {
            return request(app.getHttpServer())
                .get('/employees')
                .expect(401)
                .expect((res) => {
                expect(res.body.success).toBe(false);
                expect(res.body.error.statusCode).toBe(401);
            });
        });
        it('/employees (POST) should require authentication', () => {
            const createEmployeeDto = {
                firstName: 'Unauthorized',
                lastName: 'Test',
                email: 'unauthorized@example.com',
                phone: '123-456-7898',
                position: 'Developer',
                hireDate: '2024-01-09',
                departmentId: departmentId
            };
            return request(app.getHttpServer())
                .post('/employees')
                .send(createEmployeeDto)
                .expect(401)
                .expect((res) => {
                expect(res.body.success).toBe(false);
                expect(res.body.error.statusCode).toBe(401);
            });
        });
    });
});
//# sourceMappingURL=employees.e2e-spec.js.map