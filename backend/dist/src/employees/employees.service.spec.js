"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const typeorm_1 = require("@nestjs/typeorm");
const employees_service_1 = require("./employees.service");
const employee_entity_1 = require("./entities/employee.entity");
const department_entity_1 = require("../departments/entities/department.entity");
const search_employee_dto_1 = require("./dto/search-employee.dto");
const common_1 = require("@nestjs/common");
describe('EmployeesService', () => {
    let service;
    let employeeRepository;
    let departmentRepository;
    const mockDepartment = {
        id: 1,
        name: 'Engineering',
        description: 'Software development department',
        isActive: true,
        employees: [],
        createdAt: new Date(),
        updatedAt: new Date(),
    };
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
        department: mockDepartment,
        attendances: [],
        createdAt: new Date(),
        updatedAt: new Date(),
        get fullName() { return `${this.firstName} ${this.lastName}`; },
    };
    const mockEmployeeRepository = {
        create: jest.fn(),
        save: jest.fn(),
        find: jest.fn(),
        findOne: jest.fn(),
        findOneBy: jest.fn(),
        createQueryBuilder: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
    };
    const mockDepartmentRepository = {
        findOneBy: jest.fn(),
    };
    const mockQueryBuilder = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn(),
        getMany: jest.fn(),
    };
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            providers: [
                employees_service_1.EmployeesService,
                {
                    provide: (0, typeorm_1.getRepositoryToken)(employee_entity_1.Employee),
                    useValue: mockEmployeeRepository,
                },
                {
                    provide: (0, typeorm_1.getRepositoryToken)(department_entity_1.Department),
                    useValue: mockDepartmentRepository,
                },
            ],
        }).compile();
        service = module.get(employees_service_1.EmployeesService);
        employeeRepository = module.get((0, typeorm_1.getRepositoryToken)(employee_entity_1.Employee));
        departmentRepository = module.get((0, typeorm_1.getRepositoryToken)(department_entity_1.Department));
        jest.clearAllMocks();
        mockEmployeeRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);
    });
    it('should be defined', () => {
        expect(service).toBeDefined();
    });
    describe('create', () => {
        const createEmployeeDto = {
            firstName: 'John',
            lastName: 'Doe',
            email: 'john.doe@example.com',
            phone: '+1234567890',
            position: 'Software Engineer',
            hireDate: '2023-01-15',
            salary: 75000,
            departmentId: 1,
        };
        it('should successfully create an employee', async () => {
            employeeRepository.findOne.mockResolvedValue(null);
            departmentRepository.findOneBy.mockResolvedValue(mockDepartment);
            employeeRepository.create.mockReturnValue(mockEmployee);
            employeeRepository.save.mockResolvedValue(mockEmployee);
            const result = await service.create(createEmployeeDto);
            expect(employeeRepository.findOne).toHaveBeenCalledWith({
                where: { email: createEmployeeDto.email },
            });
            expect(departmentRepository.findOneBy).toHaveBeenCalledWith({
                id: createEmployeeDto.departmentId,
            });
            expect(employeeRepository.create).toHaveBeenCalledWith({
                ...createEmployeeDto,
                department: mockDepartment,
            });
            expect(employeeRepository.save).toHaveBeenCalledWith(mockEmployee);
            expect(result).toEqual(mockEmployee);
        });
        it('should create employee without department if departmentId is not provided', async () => {
            const createEmployeeDtoWithoutDept = { ...createEmployeeDto };
            delete createEmployeeDtoWithoutDept.departmentId;
            employeeRepository.findOne.mockResolvedValue(null);
            employeeRepository.create.mockReturnValue(mockEmployee);
            employeeRepository.save.mockResolvedValue(mockEmployee);
            const result = await service.create(createEmployeeDtoWithoutDept);
            expect(employeeRepository.findOne).toHaveBeenCalledWith({
                where: { email: createEmployeeDtoWithoutDept.email },
            });
            expect(departmentRepository.findOneBy).not.toHaveBeenCalled();
            expect(employeeRepository.create).toHaveBeenCalledWith(createEmployeeDtoWithoutDept);
            expect(result).toEqual(mockEmployee);
        });
        it('should throw ConflictException if email already exists', async () => {
            employeeRepository.findOne.mockResolvedValue(mockEmployee);
            await expect(service.create(createEmployeeDto)).rejects.toThrow(common_1.ConflictException);
            expect(employeeRepository.findOne).toHaveBeenCalledWith({
                where: { email: createEmployeeDto.email },
            });
            expect(departmentRepository.findOneBy).not.toHaveBeenCalled();
            expect(employeeRepository.create).not.toHaveBeenCalled();
        });
        it('should throw NotFoundException if department not found', async () => {
            employeeRepository.findOne.mockResolvedValue(null);
            departmentRepository.findOneBy.mockResolvedValue(null);
            await expect(service.create(createEmployeeDto)).rejects.toThrow(common_1.NotFoundException);
            expect(employeeRepository.findOne).toHaveBeenCalledWith({
                where: { email: createEmployeeDto.email },
            });
            expect(departmentRepository.findOneBy).toHaveBeenCalledWith({
                id: createEmployeeDto.departmentId,
            });
            expect(employeeRepository.create).not.toHaveBeenCalled();
        });
    });
    describe('findAll', () => {
        it('should return all active employees', async () => {
            const employees = [mockEmployee];
            employeeRepository.find.mockResolvedValue(employees);
            const result = await service.findAll();
            expect(employeeRepository.find).toHaveBeenCalledWith({
                where: { isActive: true },
                relations: ['department'],
                order: { firstName: 'ASC' },
            });
            expect(result).toEqual(employees);
        });
    });
    describe('search', () => {
        const searchDto = {
            search: 'john',
            departmentId: 1,
            position: 'engineer',
            isActive: true,
            page: 1,
            limit: 10,
            sortBy: search_employee_dto_1.EmployeeSortField.FIRST_NAME,
            sortOrder: search_employee_dto_1.SortOrder.ASC,
        };
        it('should return paginated search results', async () => {
            const employees = [mockEmployee];
            const totalCount = 1;
            mockQueryBuilder.getManyAndCount.mockResolvedValue([employees, totalCount]);
            const result = await service.search(searchDto);
            expect(employeeRepository.createQueryBuilder).toHaveBeenCalledWith('employee');
            expect(mockQueryBuilder.leftJoinAndSelect).toHaveBeenCalledWith('employee.department', 'department');
            expect(mockQueryBuilder.where).toHaveBeenCalledWith('employee.isActive = :isActive', {
                isActive: searchDto.isActive,
            });
            expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith('(employee.firstName ILIKE :search OR employee.lastName ILIKE :search OR employee.email ILIKE :search)', { search: `%${searchDto.search}%` });
            expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith('employee.departmentId = :departmentId', { departmentId: searchDto.departmentId });
            expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith('employee.position ILIKE :position', { position: `%${searchDto.position}%` });
            expect(mockQueryBuilder.orderBy).toHaveBeenCalledWith(`employee.${searchDto.sortBy}`, searchDto.sortOrder);
            expect(mockQueryBuilder.skip).toHaveBeenCalledWith(0);
            expect(mockQueryBuilder.take).toHaveBeenCalledWith(searchDto.limit);
            expect(mockQueryBuilder.getManyAndCount).toHaveBeenCalled();
            expect(result).toEqual({
                data: employees,
                meta: {
                    currentPage: searchDto.page,
                    itemsPerPage: searchDto.limit,
                    totalItems: totalCount,
                    totalPages: 1,
                    hasNextPage: false,
                    hasPreviousPage: false,
                },
            });
        });
        it('should handle empty search parameters', async () => {
            const emptySearchDto = {
                page: 1,
                limit: 10,
                sortBy: search_employee_dto_1.EmployeeSortField.FIRST_NAME,
                sortOrder: search_employee_dto_1.SortOrder.ASC,
            };
            const employees = [mockEmployee];
            const totalCount = 1;
            mockQueryBuilder.getManyAndCount.mockResolvedValue([employees, totalCount]);
            const result = await service.search(emptySearchDto);
            expect(mockQueryBuilder.where).toHaveBeenCalledWith('employee.isActive = :isActive', {
                isActive: true,
            });
            expect(mockQueryBuilder.andWhere).not.toHaveBeenCalledWith(expect.stringContaining('search'), expect.any(Object));
            expect(result.data).toEqual(employees);
        });
    });
    describe('findOne', () => {
        it('should return employee by id', async () => {
            employeeRepository.findOne.mockResolvedValue(mockEmployee);
            const result = await service.findOne(1);
            expect(employeeRepository.findOne).toHaveBeenCalledWith({
                where: { id: 1 },
                relations: ['department'],
            });
            expect(result).toEqual(mockEmployee);
        });
        it('should throw NotFoundException if employee not found', async () => {
            employeeRepository.findOne.mockResolvedValue(null);
            await expect(service.findOne(999)).rejects.toThrow(common_1.NotFoundException);
            expect(employeeRepository.findOne).toHaveBeenCalledWith({
                where: { id: 999 },
                relations: ['department'],
            });
        });
    });
    describe('update', () => {
        const updateEmployeeDto = {
            firstName: 'Jane',
            lastName: 'Smith',
            position: 'Senior Engineer',
        };
        it('should successfully update employee', async () => {
            const updatedEmployee = {
                ...mockEmployee,
                ...updateEmployeeDto,
                hireDate: mockEmployee.hireDate,
            };
            employeeRepository.findOne.mockResolvedValue(mockEmployee);
            employeeRepository.save.mockResolvedValue(updatedEmployee);
            const result = await service.update(1, updateEmployeeDto);
            expect(employeeRepository.findOne).toHaveBeenCalledWith({
                where: { id: 1 },
                relations: ['department'],
            });
            expect(employeeRepository.save).toHaveBeenCalledWith({
                ...mockEmployee,
                ...updateEmployeeDto,
            });
            expect(result).toEqual(updatedEmployee);
        });
        it('should throw NotFoundException if employee not found', async () => {
            employeeRepository.findOne.mockResolvedValue(null);
            await expect(service.update(999, updateEmployeeDto)).rejects.toThrow(common_1.NotFoundException);
            expect(employeeRepository.findOne).toHaveBeenCalledWith({
                where: { id: 999 },
                relations: ['department'],
            });
            expect(employeeRepository.save).not.toHaveBeenCalled();
        });
        it('should update department if departmentId is provided', async () => {
            const updateWithDept = { ...updateEmployeeDto, departmentId: 2 };
            const newDepartment = { ...mockDepartment, id: 2, name: 'Marketing' };
            const updatedEmployee = {
                ...mockEmployee,
                ...updateWithDept,
                department: newDepartment,
                hireDate: mockEmployee.hireDate,
            };
            employeeRepository.findOne.mockResolvedValue(mockEmployee);
            departmentRepository.findOneBy.mockResolvedValue(newDepartment);
            employeeRepository.save.mockResolvedValue(updatedEmployee);
            const result = await service.update(1, updateWithDept);
            expect(departmentRepository.findOneBy).toHaveBeenCalledWith({ id: 2 });
            expect(employeeRepository.save).toHaveBeenCalledWith({
                ...mockEmployee,
                ...updateWithDept,
                department: newDepartment,
            });
            expect(result).toEqual(updatedEmployee);
        });
    });
    describe('remove', () => {
        it('should soft delete employee', async () => {
            employeeRepository.findOneBy.mockResolvedValue(mockEmployee);
            employeeRepository.update.mockResolvedValue({ affected: 1 });
            await service.remove(1);
            expect(employeeRepository.findOneBy).toHaveBeenCalledWith({ id: 1 });
            expect(employeeRepository.update).toHaveBeenCalledWith(1, { isActive: false });
        });
        it('should throw NotFoundException if employee not found', async () => {
            employeeRepository.findOneBy.mockResolvedValue(null);
            await expect(service.remove(999)).rejects.toThrow(common_1.NotFoundException);
            expect(employeeRepository.findOneBy).toHaveBeenCalledWith({ id: 999 });
            expect(employeeRepository.update).not.toHaveBeenCalled();
        });
    });
});
//# sourceMappingURL=employees.service.spec.js.map