"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const typeorm_1 = require("@nestjs/typeorm");
const departments_service_1 = require("./departments.service");
const department_entity_1 = require("./entities/department.entity");
const employee_entity_1 = require("../employees/entities/employee.entity");
const common_1 = require("@nestjs/common");
describe('DepartmentsService', () => {
    let service;
    let departmentRepository;
    let employeeRepository;
    const mockEmployee = {
        id: 1,
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        phone: '+1234567890',
        position: 'Software Engineer',
        hireDate: new Date('2023-01-15'),
        salary: 75000,
        isActive: true,
        departmentId: 1,
        department: null,
        attendances: [],
        createdAt: new Date(),
        updatedAt: new Date(),
        get fullName() { return `${this.firstName} ${this.lastName}`; },
    };
    const mockDepartment = {
        id: 1,
        name: 'Engineering',
        description: 'Software development department',
        isActive: true,
        employees: [mockEmployee],
        createdAt: new Date(),
        updatedAt: new Date(),
    };
    const mockDepartmentRepository = {
        create: jest.fn(),
        save: jest.fn(),
        find: jest.fn(),
        findOne: jest.fn(),
        findOneBy: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
        count: jest.fn(),
    };
    const mockEmployeeRepository = {
        count: jest.fn(),
    };
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            providers: [
                departments_service_1.DepartmentsService,
                {
                    provide: (0, typeorm_1.getRepositoryToken)(department_entity_1.Department),
                    useValue: mockDepartmentRepository,
                },
                {
                    provide: (0, typeorm_1.getRepositoryToken)(employee_entity_1.Employee),
                    useValue: mockEmployeeRepository,
                },
            ],
        }).compile();
        service = module.get(departments_service_1.DepartmentsService);
        departmentRepository = module.get((0, typeorm_1.getRepositoryToken)(department_entity_1.Department));
        employeeRepository = module.get((0, typeorm_1.getRepositoryToken)(employee_entity_1.Employee));
        jest.clearAllMocks();
    });
    it('should be defined', () => {
        expect(service).toBeDefined();
    });
    describe('create', () => {
        const createDepartmentDto = {
            name: 'Engineering',
            description: 'Software development department',
        };
        it('should successfully create a department', async () => {
            departmentRepository.findOne.mockResolvedValue(null);
            departmentRepository.create.mockReturnValue(mockDepartment);
            departmentRepository.save.mockResolvedValue(mockDepartment);
            const result = await service.create(createDepartmentDto);
            expect(departmentRepository.findOne).toHaveBeenCalledWith({
                where: { name: createDepartmentDto.name },
            });
            expect(departmentRepository.create).toHaveBeenCalledWith(createDepartmentDto);
            expect(departmentRepository.save).toHaveBeenCalledWith(mockDepartment);
            expect(result).toEqual(mockDepartment);
        });
        it('should throw ConflictException if department name already exists', async () => {
            departmentRepository.findOne.mockResolvedValue(mockDepartment);
            await expect(service.create(createDepartmentDto)).rejects.toThrow(common_1.ConflictException);
            expect(departmentRepository.findOne).toHaveBeenCalledWith({
                where: { name: createDepartmentDto.name },
            });
            expect(departmentRepository.create).not.toHaveBeenCalled();
            expect(departmentRepository.save).not.toHaveBeenCalled();
        });
    });
    describe('findAll', () => {
        it('should return all active departments with employee count', async () => {
            const departments = [mockDepartment];
            departmentRepository.find.mockResolvedValue(departments);
            const result = await service.findAll();
            expect(departmentRepository.find).toHaveBeenCalledWith({
                where: { isActive: true },
                relations: ['employees'],
                order: { name: 'ASC' },
            });
            expect(result).toEqual(departments);
        });
    });
    describe('findOne', () => {
        it('should return department by id with employees', async () => {
            departmentRepository.findOne.mockResolvedValue(mockDepartment);
            const result = await service.findOne(1);
            expect(departmentRepository.findOne).toHaveBeenCalledWith({
                where: { id: 1 },
                relations: ['employees'],
            });
            expect(result).toEqual(mockDepartment);
        });
        it('should throw NotFoundException if department not found', async () => {
            departmentRepository.findOne.mockResolvedValue(null);
            await expect(service.findOne(999)).rejects.toThrow(common_1.NotFoundException);
            expect(departmentRepository.findOne).toHaveBeenCalledWith({
                where: { id: 999 },
                relations: ['employees'],
            });
        });
    });
    describe('update', () => {
        const updateDepartmentDto = {
            name: 'Updated Engineering',
            description: 'Updated description',
        };
        it('should successfully update department', async () => {
            const updatedDepartment = { ...mockDepartment, ...updateDepartmentDto };
            departmentRepository.findOne.mockResolvedValueOnce(mockDepartment);
            departmentRepository.findOne.mockResolvedValueOnce(null);
            departmentRepository.save.mockResolvedValue(updatedDepartment);
            const result = await service.update(1, updateDepartmentDto);
            expect(departmentRepository.findOne).toHaveBeenCalledWith({
                where: { id: 1 },
                relations: ['employees'],
            });
            expect(departmentRepository.findOne).toHaveBeenCalledWith({
                where: { name: updateDepartmentDto.name, id: expect.not.objectContaining({ id: 1 }) },
            });
            expect(departmentRepository.save).toHaveBeenCalledWith({
                ...mockDepartment,
                ...updateDepartmentDto,
            });
            expect(result).toEqual(updatedDepartment);
        });
        it('should throw NotFoundException if department not found', async () => {
            departmentRepository.findOne.mockResolvedValue(null);
            await expect(service.update(999, updateDepartmentDto)).rejects.toThrow(common_1.NotFoundException);
            expect(departmentRepository.findOne).toHaveBeenCalledWith({
                where: { id: 999 },
                relations: ['employees'],
            });
            expect(departmentRepository.save).not.toHaveBeenCalled();
        });
        it('should throw ConflictException if new name already exists', async () => {
            const existingDepartment = { ...mockDepartment, id: 2 };
            departmentRepository.findOne.mockResolvedValueOnce(mockDepartment);
            departmentRepository.findOne.mockResolvedValueOnce(existingDepartment);
            await expect(service.update(1, updateDepartmentDto)).rejects.toThrow(common_1.ConflictException);
            expect(departmentRepository.save).not.toHaveBeenCalled();
        });
        it('should update without name uniqueness check if name is not changed', async () => {
            const updateWithoutNameChange = { description: 'Updated description' };
            const updatedDepartment = { ...mockDepartment, ...updateWithoutNameChange };
            departmentRepository.findOne.mockResolvedValue(mockDepartment);
            departmentRepository.save.mockResolvedValue(updatedDepartment);
            const result = await service.update(1, updateWithoutNameChange);
            expect(departmentRepository.findOne).toHaveBeenCalledTimes(1);
            expect(departmentRepository.save).toHaveBeenCalledWith({
                ...mockDepartment,
                ...updateWithoutNameChange,
            });
            expect(result).toEqual(updatedDepartment);
        });
    });
    describe('remove', () => {
        it('should soft delete department when no employees assigned', async () => {
            const departmentWithoutEmployees = { ...mockDepartment, employees: [] };
            departmentRepository.findOne.mockResolvedValue(departmentWithoutEmployees);
            employeeRepository.count.mockResolvedValue(0);
            departmentRepository.update.mockResolvedValue({ affected: 1 });
            await service.remove(1);
            expect(departmentRepository.findOne).toHaveBeenCalledWith({
                where: { id: 1 },
                relations: ['employees'],
            });
            expect(employeeRepository.count).toHaveBeenCalledWith({
                where: { department: { id: 1 }, isActive: true },
            });
            expect(departmentRepository.update).toHaveBeenCalledWith(1, { isActive: false });
        });
        it('should throw NotFoundException if department not found', async () => {
            departmentRepository.findOne.mockResolvedValue(null);
            await expect(service.remove(999)).rejects.toThrow(common_1.NotFoundException);
            expect(departmentRepository.findOne).toHaveBeenCalledWith({
                where: { id: 999 },
                relations: ['employees'],
            });
            expect(employeeRepository.count).not.toHaveBeenCalled();
            expect(departmentRepository.update).not.toHaveBeenCalled();
        });
        it('should throw BadRequestException if department has active employees', async () => {
            departmentRepository.findOne.mockResolvedValue(mockDepartment);
            employeeRepository.count.mockResolvedValue(1);
            await expect(service.remove(1)).rejects.toThrow(common_1.BadRequestException);
            expect(departmentRepository.findOne).toHaveBeenCalledWith({
                where: { id: 1 },
                relations: ['employees'],
            });
            expect(employeeRepository.count).toHaveBeenCalledWith({
                where: { department: { id: 1 }, isActive: true },
            });
            expect(departmentRepository.update).not.toHaveBeenCalled();
        });
    });
    describe('getEmployeeCount', () => {
        it('should return employee count for department', async () => {
            employeeRepository.count.mockResolvedValue(5);
            const result = await service.getDepartmentStatistics(1);
            expect(employeeRepository.count).toHaveBeenCalledWith({
                where: { department: { id: 1 }, isActive: true },
            });
            expect(result.activeEmployeeCount).toBe(5);
        });
    });
});
//# sourceMappingURL=departments.service.spec.js.map