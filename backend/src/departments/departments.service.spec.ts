import { Test, TestingModule } from '@nestjs/testing';
import { Repository } from 'typeorm';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DepartmentsService } from './departments.service';
import { Department } from './entities/department.entity';
import { Employee } from '../employees/entities/employee.entity';
import { CreateDepartmentDto } from './dto/create-department.dto';
import { UpdateDepartmentDto } from './dto/update-department.dto';
import { NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';

describe('DepartmentsService', () => {
  let service: DepartmentsService;
  let departmentRepository: jest.Mocked<Repository<Department>>;
  let employeeRepository: jest.Mocked<Repository<Employee>>;

  const mockEmployee: Employee = {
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

  const mockDepartment: Department = {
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
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DepartmentsService,
        {
          provide: getRepositoryToken(Department),
          useValue: mockDepartmentRepository,
        },
        {
          provide: getRepositoryToken(Employee),
          useValue: mockEmployeeRepository,
        },
      ],
    }).compile();

    service = module.get<DepartmentsService>(DepartmentsService);
    departmentRepository = module.get(getRepositoryToken(Department));
    employeeRepository = module.get(getRepositoryToken(Employee));

    // Reset all mocks
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    const createDepartmentDto: CreateDepartmentDto = {
      name: 'Engineering',
      description: 'Software development department',
    };

    it('should successfully create a department', async () => {
      // Arrange
      departmentRepository.findOne.mockResolvedValue(null);
      departmentRepository.create.mockReturnValue(mockDepartment);
      departmentRepository.save.mockResolvedValue(mockDepartment);

      // Act
      const result = await service.create(createDepartmentDto);

      // Assert
      expect(departmentRepository.findOne).toHaveBeenCalledWith({
        where: { name: createDepartmentDto.name },
      });
      expect(departmentRepository.create).toHaveBeenCalledWith(createDepartmentDto);
      expect(departmentRepository.save).toHaveBeenCalledWith(mockDepartment);
      expect(result).toEqual(mockDepartment);
    });

    it('should throw ConflictException if department name already exists', async () => {
      // Arrange
      departmentRepository.findOne.mockResolvedValue(mockDepartment);

      // Act & Assert
      await expect(service.create(createDepartmentDto)).rejects.toThrow(
        ConflictException,
      );
      expect(departmentRepository.findOne).toHaveBeenCalledWith({
        where: { name: createDepartmentDto.name },
      });
      expect(departmentRepository.create).not.toHaveBeenCalled();
      expect(departmentRepository.save).not.toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('should return all active departments with employee count', async () => {
      // Arrange
      const departments = [mockDepartment];
      departmentRepository.find.mockResolvedValue(departments);

      // Act
      const result = await service.findAll();

      // Assert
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
      // Arrange
      departmentRepository.findOne.mockResolvedValue(mockDepartment);

      // Act
      const result = await service.findOne(1);

      // Assert
      expect(departmentRepository.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
        relations: ['employees'],
      });
      expect(result).toEqual(mockDepartment);
    });

    it('should throw NotFoundException if department not found', async () => {
      // Arrange
      departmentRepository.findOne.mockResolvedValue(null);

      // Act & Assert
      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
      expect(departmentRepository.findOne).toHaveBeenCalledWith({
        where: { id: 999 },
        relations: ['employees'],
      });
    });
  });

  describe('update', () => {
    const updateDepartmentDto: UpdateDepartmentDto = {
      name: 'Updated Engineering',
      description: 'Updated description',
    };

    it('should successfully update department', async () => {
      // Arrange
      const updatedDepartment = { ...mockDepartment, ...updateDepartmentDto };
      departmentRepository.findOne.mockResolvedValueOnce(mockDepartment); // for findOne check
      departmentRepository.findOne.mockResolvedValueOnce(null); // for name uniqueness check
      departmentRepository.save.mockResolvedValue(updatedDepartment);

      // Act
      const result = await service.update(1, updateDepartmentDto);

      // Assert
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
      // Arrange
      departmentRepository.findOne.mockResolvedValue(null);

      // Act & Assert
      await expect(service.update(999, updateDepartmentDto)).rejects.toThrow(
        NotFoundException,
      );
      expect(departmentRepository.findOne).toHaveBeenCalledWith({
        where: { id: 999 },
        relations: ['employees'],
      });
      expect(departmentRepository.save).not.toHaveBeenCalled();
    });

    it('should throw ConflictException if new name already exists', async () => {
      // Arrange
      const existingDepartment = { ...mockDepartment, id: 2 };
      departmentRepository.findOne.mockResolvedValueOnce(mockDepartment); // for findOne check
      departmentRepository.findOne.mockResolvedValueOnce(existingDepartment); // for name uniqueness check

      // Act & Assert
      await expect(service.update(1, updateDepartmentDto)).rejects.toThrow(
        ConflictException,
      );
      expect(departmentRepository.save).not.toHaveBeenCalled();
    });

    it('should update without name uniqueness check if name is not changed', async () => {
      // Arrange
      const updateWithoutNameChange = { description: 'Updated description' };
      const updatedDepartment = { ...mockDepartment, ...updateWithoutNameChange };
      departmentRepository.findOne.mockResolvedValue(mockDepartment);
      departmentRepository.save.mockResolvedValue(updatedDepartment);

      // Act
      const result = await service.update(1, updateWithoutNameChange);

      // Assert
      expect(departmentRepository.findOne).toHaveBeenCalledTimes(1); // Only for findOne check
      expect(departmentRepository.save).toHaveBeenCalledWith({
        ...mockDepartment,
        ...updateWithoutNameChange,
      });
      expect(result).toEqual(updatedDepartment);
    });
  });

  describe('remove', () => {
    it('should soft delete department when no employees assigned', async () => {
      // Arrange
      const departmentWithoutEmployees = { ...mockDepartment, employees: [] };
      departmentRepository.findOne.mockResolvedValue(departmentWithoutEmployees);
      employeeRepository.count.mockResolvedValue(0);
      departmentRepository.update.mockResolvedValue({ affected: 1 } as any);

      // Act
      await service.remove(1);

      // Assert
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
      // Arrange
      departmentRepository.findOne.mockResolvedValue(null);

      // Act & Assert
      await expect(service.remove(999)).rejects.toThrow(NotFoundException);
      expect(departmentRepository.findOne).toHaveBeenCalledWith({
        where: { id: 999 },
        relations: ['employees'],
      });
      expect(employeeRepository.count).not.toHaveBeenCalled();
      expect(departmentRepository.update).not.toHaveBeenCalled();
    });

    it('should throw BadRequestException if department has active employees', async () => {
      // Arrange
      departmentRepository.findOne.mockResolvedValue(mockDepartment);
      employeeRepository.count.mockResolvedValue(1);

      // Act & Assert
      await expect(service.remove(1)).rejects.toThrow(BadRequestException);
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
      // Arrange
      employeeRepository.count.mockResolvedValue(5);

      // Act
      const result = await service.getDepartmentStatistics(1);

      // Assert
      expect(employeeRepository.count).toHaveBeenCalledWith({
        where: { department: { id: 1 }, isActive: true },
      });
      expect(result.activeEmployeeCount).toBe(5);
    });
  });
});