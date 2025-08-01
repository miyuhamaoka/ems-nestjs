import { Test, TestingModule } from '@nestjs/testing';
import { Repository } from 'typeorm';
import { getRepositoryToken } from '@nestjs/typeorm';
import { AttendanceService } from './attendance.service';
import { Attendance, AttendanceStatus } from './entities/attendance.entity';
import { Employee } from '../employees/entities/employee.entity';
import { CreateAttendanceDto } from './dto/create-attendance.dto';
import { ClockInDto } from './dto/clock-in.dto';
import { ClockOutDto } from './dto/clock-out.dto';
import { SearchAttendanceDto, AttendanceSortField, SortOrder } from './dto/search-attendance.dto';
import { NotFoundException, BadRequestException } from '@nestjs/common';

describe('AttendanceService', () => {
  let service: AttendanceService;
  let attendanceRepository: jest.Mocked<Repository<Attendance>>;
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

  const mockAttendance: Attendance = {
    id: 1,
    employeeId: 1,
    employee: mockEmployee,
    date: new Date('2023-12-01'),
    clockIn: '09:00',
    clockOut: '17:00',
    status: AttendanceStatus.PRESENT,
    hoursWorked: 8,
    notes: 'Regular work day',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockAttendanceRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    findOneBy: jest.fn(),
    createQueryBuilder: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  const mockEmployeeRepository = {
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
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AttendanceService,
        {
          provide: getRepositoryToken(Attendance),
          useValue: mockAttendanceRepository,
        },
        {
          provide: getRepositoryToken(Employee),
          useValue: mockEmployeeRepository,
        },
      ],
    }).compile();

    service = module.get<AttendanceService>(AttendanceService);
    attendanceRepository = module.get(getRepositoryToken(Attendance));
    employeeRepository = module.get(getRepositoryToken(Employee));

    // Reset all mocks
    jest.clearAllMocks();
    mockAttendanceRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    const createAttendanceDto: CreateAttendanceDto = {
      employeeId: 1,
      date: '2023-12-01',
      clockIn: '09:00',
      clockOut: '17:00',
      status: AttendanceStatus.PRESENT,
      notes: 'Regular work day',
    };

    it('should successfully create attendance record', async () => {
      // Arrange
      employeeRepository.findOneBy.mockResolvedValue(mockEmployee);
      attendanceRepository.findOne.mockResolvedValue(null);
      attendanceRepository.create.mockReturnValue(mockAttendance);
      attendanceRepository.save.mockResolvedValue(mockAttendance);

      // Act
      const result = await service.create(createAttendanceDto);

      // Assert
      expect(employeeRepository.findOneBy).toHaveBeenCalledWith({
        id: createAttendanceDto.employeeId,
      });
      expect(attendanceRepository.findOne).toHaveBeenCalledWith({
        where: {
          employee: { id: createAttendanceDto.employeeId },
          date: createAttendanceDto.date,
        },
      });
      expect(attendanceRepository.create).toHaveBeenCalledWith({
        employee: mockEmployee,
        date: createAttendanceDto.date,
        clockIn: createAttendanceDto.clockIn,
        clockOut: createAttendanceDto.clockOut,
        status: createAttendanceDto.status,
        notes: createAttendanceDto.notes,
        hoursWorked: 8, // calculated from 09:00 to 17:00
      });
      expect(result).toEqual(mockAttendance);
    });

    it('should throw NotFoundException if employee not found', async () => {
      // Arrange
      employeeRepository.findOneBy.mockResolvedValue(null);

      // Act & Assert
      await expect(service.create(createAttendanceDto)).rejects.toThrow(
        NotFoundException,
      );
      expect(employeeRepository.findOneBy).toHaveBeenCalledWith({
        id: createAttendanceDto.employeeId,
      });
      expect(attendanceRepository.findOne).not.toHaveBeenCalled();
    });

    it('should throw BadRequestException if attendance already exists for the date', async () => {
      // Arrange
      employeeRepository.findOneBy.mockResolvedValue(mockEmployee);
      attendanceRepository.findOne.mockResolvedValue(mockAttendance);

      // Act & Assert
      await expect(service.create(createAttendanceDto)).rejects.toThrow(
        BadRequestException,
      );
      expect(attendanceRepository.create).not.toHaveBeenCalled();
    });

    it('should calculate hours worked correctly', async () => {
      // Arrange
      const dtoWithDifferentTimes = {
        ...createAttendanceDto,
        clockIn: '08:30',
        clockOut: '16:45',
      };
      employeeRepository.findOneBy.mockResolvedValue(mockEmployee);
      attendanceRepository.findOne.mockResolvedValue(null);
      attendanceRepository.create.mockReturnValue(mockAttendance);
      attendanceRepository.save.mockResolvedValue(mockAttendance);

      // Act
      await service.create(dtoWithDifferentTimes);

      // Assert
      expect(attendanceRepository.create).toHaveBeenCalledWith({
        employee: mockEmployee,
        date: dtoWithDifferentTimes.date,
        clockIn: dtoWithDifferentTimes.clockIn,
        clockOut: dtoWithDifferentTimes.clockOut,
        status: dtoWithDifferentTimes.status,
        notes: dtoWithDifferentTimes.notes,
        hoursWorked: 8.25, // 8 hours 15 minutes
      });
    });
  });

  describe('clockIn', () => {
    const clockInDto: ClockInDto = {
      employeeId: 1,
      notes: 'Started early today',
    };

    it('should successfully clock in employee', async () => {
      // Arrange
      const today = new Date().toISOString().split('T')[0];
      const currentTime = new Date().toTimeString().slice(0, 5);
      
      employeeRepository.findOneBy.mockResolvedValue(mockEmployee);
      attendanceRepository.findOne.mockResolvedValue(null);
      
      const newAttendance = {
        ...mockAttendance,
        date: new Date(today),
        clockIn: currentTime,
        clockOut: null,
        status: AttendanceStatus.PRESENT,
        hoursWorked: 0,
      };
      
      attendanceRepository.create.mockReturnValue(newAttendance);
      attendanceRepository.save.mockResolvedValue(newAttendance);

      // Act
      const result = await service.clockIn(clockInDto);

      // Assert
      expect(employeeRepository.findOneBy).toHaveBeenCalledWith({
        id: clockInDto.employeeId,
      });
      expect(attendanceRepository.findOne).toHaveBeenCalledWith({
        where: {
          employee: { id: clockInDto.employeeId },
          date: today,
        },
      });
      expect(attendanceRepository.create).toHaveBeenCalledWith({
        employee: mockEmployee,
        date: today,
        clockIn: expect.any(String),
        status: AttendanceStatus.PRESENT,
        notes: clockInDto.notes,
        hoursWorked: 0,
      });
      expect(result).toEqual(newAttendance);
    });

    it('should throw BadRequestException if already clocked in today', async () => {
      // Arrange
      employeeRepository.findOneBy.mockResolvedValue(mockEmployee);
      attendanceRepository.findOne.mockResolvedValue(mockAttendance);

      // Act & Assert
      await expect(service.clockIn(clockInDto)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('clockOut', () => {
    const clockOutDto: ClockOutDto = {
      employeeId: 1,
      notes: 'Completed all tasks',
    };

    it('should successfully clock out employee', async () => {
      // Arrange
      const today = new Date().toISOString().split('T')[0];
      const currentTime = new Date().toTimeString().slice(0, 5);
      
      const attendanceWithoutClockOut = {
        ...mockAttendance,
        clockOut: null,
        hoursWorked: 0,
      };
      
      employeeRepository.findOneBy.mockResolvedValue(mockEmployee);
      attendanceRepository.findOne.mockResolvedValue(attendanceWithoutClockOut);
      attendanceRepository.save.mockResolvedValue(mockAttendance);

      // Act
      const result = await service.clockOut(clockOutDto);

      // Assert
      expect(employeeRepository.findOneBy).toHaveBeenCalledWith({
        id: clockOutDto.employeeId,
      });
      expect(attendanceRepository.findOne).toHaveBeenCalledWith({
        where: {
          employee: { id: clockOutDto.employeeId },
          date: today,
        },
      });
      expect(attendanceRepository.save).toHaveBeenCalledWith({
        ...attendanceWithoutClockOut,
        clockOut: expect.any(String),
        notes: clockOutDto.notes,
        hoursWorked: expect.any(Number),
      });
      expect(result).toEqual(mockAttendance);
    });

    it('should throw BadRequestException if not clocked in today', async () => {
      // Arrange
      employeeRepository.findOneBy.mockResolvedValue(mockEmployee);
      attendanceRepository.findOne.mockResolvedValue(null);

      // Act & Assert
      await expect(service.clockOut(clockOutDto)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should throw BadRequestException if already clocked out', async () => {
      // Arrange
      employeeRepository.findOneBy.mockResolvedValue(mockEmployee);
      attendanceRepository.findOne.mockResolvedValue(mockAttendance); // already has clockOut

      // Act & Assert
      await expect(service.clockOut(clockOutDto)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('search', () => {
    const searchDto: SearchAttendanceDto = {
      employeeId: 1,
      startDate: '2023-12-01',
      endDate: '2023-12-31',
      status: AttendanceStatus.PRESENT,
      page: 1,
      limit: 10,
      sortBy: AttendanceSortField.DATE,
      sortOrder: SortOrder.DESC,
    };

    it('should return paginated search results', async () => {
      // Arrange
      const attendanceRecords = [mockAttendance];
      const totalCount = 1;
      mockQueryBuilder.getManyAndCount.mockResolvedValue([attendanceRecords, totalCount]);

      // Act
      const result = await service.findWithFilters(
        searchDto.page,
        searchDto.limit,
        searchDto.employeeId,
        searchDto.startDate,
        searchDto.endDate,
        searchDto.status
      );

      // Assert
      expect(attendanceRepository.createQueryBuilder).toHaveBeenCalledWith('attendance');
      expect(mockQueryBuilder.leftJoinAndSelect).toHaveBeenCalledWith(
        'attendance.employee',
        'employee',
      );
      expect(mockQueryBuilder.where).toHaveBeenCalledWith('1=1');
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'attendance.employeeId = :employeeId',
        { employeeId: searchDto.employeeId },
      );
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'attendance.date >= :startDate',
        { startDate: searchDto.startDate },
      );
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'attendance.date <= :endDate',
        { endDate: searchDto.endDate },
      );
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'attendance.status = :status',
        { status: searchDto.status },
      );
      expect(mockQueryBuilder.orderBy).toHaveBeenCalledWith(
        `attendance.${searchDto.sortBy}`,
        searchDto.sortOrder,
      );
      expect(mockQueryBuilder.skip).toHaveBeenCalledWith(0);
      expect(mockQueryBuilder.take).toHaveBeenCalledWith(searchDto.limit);

      expect(result).toEqual({
        data: attendanceRecords,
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
      // Arrange
      const emptySearchDto: SearchAttendanceDto = {
        page: 1,
        limit: 10,
        sortBy: AttendanceSortField.DATE,
        sortOrder: SortOrder.DESC,
      };
      const attendanceRecords = [mockAttendance];
      const totalCount = 1;
      mockQueryBuilder.getManyAndCount.mockResolvedValue([attendanceRecords, totalCount]);

      // Act
      const result = await service.findWithFilters(
        emptySearchDto.page,
        emptySearchDto.limit
      );

      // Assert
      expect(mockQueryBuilder.where).toHaveBeenCalledWith('1=1');
      expect(mockQueryBuilder.andWhere).not.toHaveBeenCalledWith(
        'attendance.employeeId = :employeeId',
        expect.any(Object),
      );
      expect(result.data).toEqual(attendanceRecords);
    });
  });

  describe('findOne', () => {
    it('should return attendance record by id', async () => {
      // Arrange
      attendanceRepository.findOne.mockResolvedValue(mockAttendance);

      // Act
      const result = await service.findOne(1);

      // Assert
      expect(attendanceRepository.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
        relations: ['employee'],
      });
      expect(result).toEqual(mockAttendance);
    });

    it('should throw NotFoundException if attendance record not found', async () => {
      // Arrange
      attendanceRepository.findOne.mockResolvedValue(null);

      // Act & Assert
      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('calculateHoursWorked', () => {
    it('should calculate hours worked correctly', () => {
      // Test cases
      expect(service['calculateHoursWorked']('09:00', '17:00')).toBe(8);
      expect(service['calculateHoursWorked']('08:30', '16:45')).toBe(8.25);
      expect(service['calculateHoursWorked']('10:15', '14:30')).toBe(4.25);
    });

    it('should return 0 if clockOut is before clockIn', () => {
      expect(service['calculateHoursWorked']('17:00', '09:00')).toBe(0);
    });

    it('should handle edge cases', () => {
      expect(service['calculateHoursWorked']('00:00', '23:59')).toBe(23.98);
      expect(service['calculateHoursWorked']('12:00', '12:00')).toBe(0);
    });
  });
});