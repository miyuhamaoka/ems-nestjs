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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmployeesController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const employees_service_1 = require("./employees.service");
const create_employee_dto_1 = require("./dto/create-employee.dto");
const update_employee_dto_1 = require("./dto/update-employee.dto");
const search_employee_dto_1 = require("./dto/search-employee.dto");
const employee_search_response_dto_1 = require("./dto/employee-search-response.dto");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
let EmployeesController = class EmployeesController {
    constructor(employeesService) {
        this.employeesService = employeesService;
    }
    create(createEmployeeDto) {
        return this.employeesService.create(createEmployeeDto);
    }
    search(searchDto) {
        return this.employeesService.search(searchDto);
    }
    findAll(departmentId) {
        if (departmentId) {
            return this.employeesService.findByDepartment(+departmentId);
        }
        return this.employeesService.findAll();
    }
    findOne(id) {
        return this.employeesService.findOne(+id);
    }
    update(id, updateEmployeeDto) {
        return this.employeesService.update(+id, updateEmployeeDto);
    }
    remove(id) {
        return this.employeesService.remove(+id);
    }
};
exports.EmployeesController = EmployeesController;
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: 'Create a new employee' }),
    (0, swagger_1.ApiBody)({ type: create_employee_dto_1.CreateEmployeeDto }),
    (0, swagger_1.ApiResponse)({
        status: 201,
        description: 'Employee successfully created',
        example: {
            id: 1,
            firstName: 'John',
            lastName: 'Doe',
            email: 'john.doe@company.com',
            phone: '+1234567890',
            position: 'Software Engineer',
            hireDate: '2023-01-15',
            salary: 75000,
            isActive: true,
            departmentId: 1,
            department: {
                id: 1,
                name: 'Engineering',
                description: 'Software Development Department'
            },
            createdAt: '2023-01-01T00:00:00.000Z',
            updatedAt: '2023-01-01T00:00:00.000Z'
        }
    }),
    (0, swagger_1.ApiResponse)({ status: 409, description: 'Employee with this email already exists' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Department not found' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Invalid input data' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_employee_dto_1.CreateEmployeeDto]),
    __metadata("design:returntype", void 0)
], EmployeesController.prototype, "create", null);
__decorate([
    (0, common_1.Get)('search'),
    (0, swagger_1.ApiOperation)({
        summary: 'Search employees with filters and pagination',
        description: 'Search employees by name, email, department, or position with pagination and sorting support'
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Employees retrieved successfully',
        type: employee_search_response_dto_1.EmployeeSearchResponseDto,
        example: {
            data: [
                {
                    id: 1,
                    firstName: 'John',
                    lastName: 'Doe',
                    email: 'john.doe@company.com',
                    position: 'Software Engineer',
                    department: {
                        id: 1,
                        name: 'Engineering'
                    }
                }
            ],
            meta: {
                currentPage: 1,
                itemsPerPage: 10,
                totalItems: 50,
                totalPages: 5,
                hasNextPage: true,
                hasPreviousPage: false
            }
        }
    }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [search_employee_dto_1.SearchEmployeeDto]),
    __metadata("design:returntype", void 0)
], EmployeesController.prototype, "search", null);
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'Get all employees' }),
    (0, swagger_1.ApiQuery)({
        name: 'departmentId',
        required: false,
        type: Number,
        description: 'Filter employees by department ID'
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Employees retrieved successfully',
        example: [
            {
                id: 1,
                firstName: 'John',
                lastName: 'Doe',
                email: 'john.doe@company.com',
                phone: '+1234567890',
                position: 'Software Engineer',
                hireDate: '2023-01-15',
                salary: 75000,
                isActive: true,
                department: {
                    id: 1,
                    name: 'Engineering',
                    description: 'Software Development Department'
                }
            }
        ]
    }),
    __param(0, (0, common_1.Query)('departmentId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], EmployeesController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Get employee by ID' }),
    (0, swagger_1.ApiParam)({ name: 'id', type: 'number', description: 'Employee ID' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Employee retrieved successfully',
        example: {
            id: 1,
            firstName: 'John',
            lastName: 'Doe',
            email: 'john.doe@company.com',
            phone: '+1234567890',
            position: 'Software Engineer',
            hireDate: '2023-01-15',
            salary: 75000,
            isActive: true,
            department: {
                id: 1,
                name: 'Engineering',
                description: 'Software Development Department'
            },
            attendances: []
        }
    }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Employee not found' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], EmployeesController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Update employee' }),
    (0, swagger_1.ApiParam)({ name: 'id', type: 'number', description: 'Employee ID' }),
    (0, swagger_1.ApiBody)({ type: update_employee_dto_1.UpdateEmployeeDto }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Employee updated successfully',
        example: {
            id: 1,
            firstName: 'John',
            lastName: 'Doe',
            email: 'john.doe@company.com',
            phone: '+1234567890',
            position: 'Senior Software Engineer',
            hireDate: '2023-01-15',
            salary: 85000,
            isActive: true,
            departmentId: 1
        }
    }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Employee not found' }),
    (0, swagger_1.ApiResponse)({ status: 409, description: 'Employee with this email already exists' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_employee_dto_1.UpdateEmployeeDto]),
    __metadata("design:returntype", void 0)
], EmployeesController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Delete employee (soft delete)' }),
    (0, swagger_1.ApiParam)({ name: 'id', type: 'number', description: 'Employee ID' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Employee deleted successfully' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Employee not found' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], EmployeesController.prototype, "remove", null);
exports.EmployeesController = EmployeesController = __decorate([
    (0, swagger_1.ApiTags)('Employees'),
    (0, common_1.Controller)('employees'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    __metadata("design:paramtypes", [employees_service_1.EmployeesService])
], EmployeesController);
//# sourceMappingURL=employees.controller.js.map