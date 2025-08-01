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
exports.DepartmentsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const department_entity_1 = require("./entities/department.entity");
const employee_entity_1 = require("../employees/entities/employee.entity");
const business_exception_1 = require("../common/exceptions/business.exception");
let DepartmentsService = class DepartmentsService {
    constructor(departmentRepository, employeeRepository) {
        this.departmentRepository = departmentRepository;
        this.employeeRepository = employeeRepository;
    }
    async create(createDepartmentDto) {
        const { name, description } = createDepartmentDto;
        const existingDepartment = await this.departmentRepository.findOne({
            where: { name },
        });
        const department = this.departmentRepository.create({
            name,
            description,
        });
        return this.departmentRepository.save(department);
    }
    async findAll() {
        return this.departmentRepository.find({
            where: { isActive: true },
            relations: ['employees'],
            order: { name: 'ASC' },
        });
    }
    async findOne(id) {
        const department = await this.departmentRepository.findOne({
            where: { id, isActive: true },
            relations: ['employees'],
        });
        if (!department) {
            throw new business_exception_1.DepartmentNotFoundException(id);
        }
        return department;
    }
    async update(id, updateDepartmentDto) {
        const department = await this.findOne(id);
        if (updateDepartmentDto.name && updateDepartmentDto.name !== department.name) {
            const existingDepartment = await this.departmentRepository.findOne({
                where: { name: updateDepartmentDto.name },
            });
            if (existingDepartment) {
                throw new business_exception_1.DuplicateDepartmentNameException(updateDepartmentDto.name);
            }
        }
        Object.assign(department, updateDepartmentDto);
        return this.departmentRepository.save(department);
    }
    async remove(id) {
        const department = await this.findOne(id);
        department.isActive = false;
        await this.departmentRepository.save(department);
    }
    async getDepartmentEmployees(departmentId) {
        const department = await this.findOne(departmentId);
        return this.employeeRepository.find({
            where: { departmentId, isActive: true },
            relations: ['department'],
            order: { firstName: 'ASC', lastName: 'ASC' },
        });
    }
    async changeEmployeeDepartment(employeeId, newDepartmentId) {
        const employee = await this.employeeRepository.findOne({
            where: { id: employeeId, isActive: true },
            relations: ['department'],
        });
        if (!employee) {
            throw new business_exception_1.EmployeeNotFoundException(employeeId);
        }
        const newDepartment = await this.findOne(newDepartmentId);
        employee.departmentId = newDepartmentId;
        employee.department = newDepartment;
        return this.employeeRepository.save(employee);
    }
    async getDepartmentStatistics(departmentId) {
        const department = await this.findOne(departmentId);
        const employees = await this.employeeRepository.find({
            where: { departmentId },
            relations: ['department'],
        });
        const activeEmployees = employees.filter(emp => emp.isActive);
        const employeeCount = employees.length;
        const activeEmployeeCount = activeEmployees.length;
        const salaries = activeEmployees
            .filter(emp => emp.salary !== null && emp.salary !== undefined)
            .map(emp => Number(emp.salary));
        const totalSalary = salaries.reduce((sum, salary) => sum + salary, 0);
        const averageSalary = salaries.length > 0 ? totalSalary / salaries.length : 0;
        const positionMap = new Map();
        activeEmployees.forEach(emp => {
            const position = emp.position;
            positionMap.set(position, (positionMap.get(position) || 0) + 1);
        });
        const positions = Array.from(positionMap.entries()).map(([position, count]) => ({
            position,
            count,
        }));
        return {
            department,
            employeeCount,
            activeEmployeeCount,
            averageSalary: Math.round(averageSalary * 100) / 100,
            totalSalary,
            positions,
        };
    }
    async findAllWithEmployeeCounts() {
        const departments = await this.departmentRepository
            .createQueryBuilder('department')
            .leftJoinAndSelect('department.employees', 'employee', 'employee.isActive = :isActive', { isActive: true })
            .where('department.isActive = :isActive', { isActive: true })
            .orderBy('department.name', 'ASC')
            .getMany();
        return departments.map(department => ({
            ...department,
            employeeCount: department.employees?.length || 0,
        }));
    }
    async validateDepartmentExists(departmentId) {
        const department = await this.departmentRepository.findOne({
            where: { id: departmentId, isActive: true },
        });
        if (!department) {
            throw new business_exception_1.DepartmentNotFoundException(departmentId);
        }
        return department;
    }
};
exports.DepartmentsService = DepartmentsService;
exports.DepartmentsService = DepartmentsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(department_entity_1.Department)),
    __param(1, (0, typeorm_1.InjectRepository)(employee_entity_1.Employee)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], DepartmentsService);
//# sourceMappingURL=departments.service.js.map