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
exports.EmployeesService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const employee_entity_1 = require("./entities/employee.entity");
const department_entity_1 = require("../departments/entities/department.entity");
const business_exception_1 = require("../common/exceptions/business.exception");
let EmployeesService = class EmployeesService {
    constructor(employeeRepository, departmentRepository) {
        this.employeeRepository = employeeRepository;
        this.departmentRepository = departmentRepository;
    }
    async create(createEmployeeDto) {
        const { email, departmentId, ...employeeData } = createEmployeeDto;
        const existingEmployee = await this.employeeRepository.findOne({
            where: { email },
        });
        if (existingEmployee) {
            throw new business_exception_1.DuplicateEmailException(email, 'employee');
        }
        if (departmentId) {
            const department = await this.departmentRepository.findOne({
                where: { id: departmentId, isActive: true },
            });
            if (!department) {
                throw new business_exception_1.DepartmentNotFoundException(departmentId);
            }
        }
        const employee = this.employeeRepository.create({
            ...employeeData,
            email,
            departmentId,
            hireDate: new Date(createEmployeeDto.hireDate),
        });
        return this.employeeRepository.save(employee);
    }
    async findAll() {
        return this.employeeRepository.find({
            where: { isActive: true },
            relations: ['department'],
            order: { firstName: 'ASC', lastName: 'ASC' },
        });
    }
    async findOne(id) {
        const employee = await this.employeeRepository.findOne({
            where: { id, isActive: true },
            relations: ['department', 'attendances'],
        });
        if (!employee) {
            throw new business_exception_1.EmployeeNotFoundException(id);
        }
        return employee;
    }
    async update(id, updateEmployeeDto) {
        const employee = await this.findOne(id);
        if (updateEmployeeDto.email && updateEmployeeDto.email !== employee.email) {
            const existingEmployee = await this.employeeRepository.findOne({
                where: { email: updateEmployeeDto.email },
            });
            if (existingEmployee) {
                throw new business_exception_1.DuplicateEmailException(updateEmployeeDto.email, 'employee');
            }
        }
        if (updateEmployeeDto.departmentId) {
            const department = await this.departmentRepository.findOne({
                where: { id: updateEmployeeDto.departmentId, isActive: true },
            });
            if (!department) {
                throw new business_exception_1.DepartmentNotFoundException(updateEmployeeDto.departmentId);
            }
        }
        if (updateEmployeeDto.hireDate) {
            updateEmployeeDto.hireDate = new Date(updateEmployeeDto.hireDate);
        }
        Object.assign(employee, updateEmployeeDto);
        return this.employeeRepository.save(employee);
    }
    async remove(id) {
        const employee = await this.findOne(id);
        employee.isActive = false;
        await this.employeeRepository.save(employee);
    }
    async findByDepartment(departmentId) {
        return this.employeeRepository.find({
            where: { departmentId, isActive: true },
            relations: ['department'],
            order: { firstName: 'ASC', lastName: 'ASC' },
        });
    }
    async search(searchDto) {
        const { search, departmentId, position, page, limit, sortBy, sortOrder } = searchDto;
        const queryBuilder = this.employeeRepository
            .createQueryBuilder('employee')
            .leftJoinAndSelect('employee.department', 'department')
            .where('employee.isActive = :isActive', { isActive: true });
        if (search) {
            queryBuilder.andWhere('(employee.firstName = :search OR employee.lastName = :search)', { search: search });
        }
        if (departmentId) {
            queryBuilder.andWhere('employee.departmentId = :departmentId', { departmentId });
        }
        queryBuilder.orderBy('employee.id', 'ASC');
        const totalItems = await queryBuilder.getCount();
        const skip = page * limit;
        queryBuilder.skip(skip).take(limit);
        const employees = await queryBuilder.getMany();
        const totalPages = totalItems / limit;
        const hasNextPage = page < totalPages;
        const hasPreviousPage = page > 1;
        const meta = {
            currentPage: page,
            itemsPerPage: limit,
            totalItems,
            totalPages,
            hasNextPage,
            hasPreviousPage,
        };
        const employeeResponseDtos = employees.map(employee => ({
            ...employee,
            hireDate: employee.hireDate.toISOString().split('T')[0],
        }));
        return {
            data: employeeResponseDtos,
            meta,
            message: 'Employees retrieved successfully',
        };
    }
};
exports.EmployeesService = EmployeesService;
exports.EmployeesService = EmployeesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(employee_entity_1.Employee)),
    __param(1, (0, typeorm_1.InjectRepository)(department_entity_1.Department)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], EmployeesService);
//# sourceMappingURL=employees.service.js.map