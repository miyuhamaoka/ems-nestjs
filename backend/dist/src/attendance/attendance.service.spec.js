"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const typeorm_1 = require("@nestjs/typeorm");
const attendance_service_1 = require("./attendance.service");
const attendance_entity_1 = require("./entities/attendance.entity");
const employee_entity_1 = require("../employees/entities/employee.entity");
const search_attendance_dto_1 = require("./dto/search-attendance.dto");
const common_1 = require("@nestjs/common");
describe('AttendanceService', () => {
    let service;
    let attendanceRepository;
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
    const mockAttendance = {
        id: 1,
        employeeId: 1,
        employee: mockEmployee,
        date: new Date('2023-12-01'),
        clockIn: '09:00',
        clockOut: '17:00',
        status: attendance_entity_1.AttendanceStatus.PRESENT,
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
        const module = await testing_1.Test.createTestingModule({
            providers: [
                attendance_service_1.AttendanceService,
                {
                    provide: (0, typeorm_1.getRepositoryToken)(attendance_entity_1.Attendance),
                    useValue: mockAttendanceRepository,
                },
                {
                    provide: (0, typeorm_1.getRepositoryToken)(employee_entity_1.Employee),
                    useValue: mockEmployeeRepository,
                },
            ],
        }).compile();
        service = module.get(attendance_service_1.AttendanceService);
        attendanceRepository = module.get((0, typeorm_1.getRepositoryToken)(attendance_entity_1.Attendance));
        employeeRepository = module.get((0, typeorm_1.getRepositoryToken)(employee_entity_1.Employee));
        jest.clearAllMocks();
        mockAttendanceRepository.createQueryBuilder.mockReturnValue(mockQueryBuilder);
    });
    it('should be defined', () => {
        expect(service).toBeDefined();
    });
    describe('create', () => {
        const createAttendanceDto = {
            employeeId: 1,
            date: '2023-12-01',
            clockIn: '09:00',
            clockOut: '17:00',
            status: attendance_entity_1.AttendanceStatus.PRESENT,
            notes: 'Regular work day',
        };
        it('should successfully create attendance record', async () => {
            employeeRepository.findOneBy.mockResolvedValue(mockEmployee);
            attendanceRepository.findOne.mockResolvedValue(null);
            attendanceRepository.create.mockReturnValue(mockAttendance);
            attendanceRepository.save.mockResolvedValue(mockAttendance);
            const result = await service.create(createAttendanceDto);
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
                hoursWorked: 8,
            });
            expect(result).toEqual(mockAttendance);
        });
        it('should throw NotFoundException if employee not found', async () => {
            employeeRepository.findOneBy.mockResolvedValue(null);
            await expect(service.create(createAttendanceDto)).rejects.toThrow(common_1.NotFoundException);
            expect(employeeRepository.findOneBy).toHaveBeenCalledWith({
                id: createAttendanceDto.employeeId,
            });
            expect(attendanceRepository.findOne).not.toHaveBeenCalled();
        });
        it('should throw BadRequestException if attendance already exists for the date', async () => {
            employeeRepository.findOneBy.mockResolvedValue(mockEmployee);
            attendanceRepository.findOne.mockResolvedValue(mockAttendance);
            await expect(service.create(createAttendanceDto)).rejects.toThrow(common_1.BadRequestException);
            expect(attendanceRepository.create).not.toHaveBeenCalled();
        });
        it('should calculate hours worked correctly', async () => {
            const dtoWithDifferentTimes = {
                ...createAttendanceDto,
                clockIn: '08:30',
                clockOut: '16:45',
            };
            employeeRepository.findOneBy.mockResolvedValue(mockEmployee);
            attendanceRepository.findOne.mockResolvedValue(null);
            attendanceRepository.create.mockReturnValue(mockAttendance);
            attendanceRepository.save.mockResolvedValue(mockAttendance);
            await service.create(dtoWithDifferentTimes);
            expect(attendanceRepository.create).toHaveBeenCalledWith({
                employee: mockEmployee,
                date: dtoWithDifferentTimes.date,
                clockIn: dtoWithDifferentTimes.clockIn,
                clockOut: dtoWithDifferentTimes.clockOut,
                status: dtoWithDifferentTimes.status,
                notes: dtoWithDifferentTimes.notes,
                hoursWorked: 8.25,
            });
        });
    });
    describe('clockIn', () => {
        const clockInDto = {
            employeeId: 1,
            notes: 'Started early today',
        };
        it('should successfully clock in employee', async () => {
            const today = new Date().toISOString().split('T')[0];
            const currentTime = new Date().toTimeString().slice(0, 5);
            employeeRepository.findOneBy.mockResolvedValue(mockEmployee);
            attendanceRepository.findOne.mockResolvedValue(null);
            const newAttendance = {
                ...mockAttendance,
                date: new Date(today),
                clockIn: currentTime,
                clockOut: null,
                status: attendance_entity_1.AttendanceStatus.PRESENT,
                hoursWorked: 0,
            };
            attendanceRepository.create.mockReturnValue(newAttendance);
            attendanceRepository.save.mockResolvedValue(newAttendance);
            const result = await service.clockIn(clockInDto);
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
                status: attendance_entity_1.AttendanceStatus.PRESENT,
                notes: clockInDto.notes,
                hoursWorked: 0,
            });
            expect(result).toEqual(newAttendance);
        });
        it('should throw BadRequestException if already clocked in today', async () => {
            employeeRepository.findOneBy.mockResolvedValue(mockEmployee);
            attendanceRepository.findOne.mockResolvedValue(mockAttendance);
            await expect(service.clockIn(clockInDto)).rejects.toThrow(common_1.BadRequestException);
        });
    });
    describe('clockOut', () => {
        const clockOutDto = {
            employeeId: 1,
            notes: 'Completed all tasks',
        };
        it('should successfully clock out employee', async () => {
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
            const result = await service.clockOut(clockOutDto);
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
            employeeRepository.findOneBy.mockResolvedValue(mockEmployee);
            attendanceRepository.findOne.mockResolvedValue(null);
            await expect(service.clockOut(clockOutDto)).rejects.toThrow(common_1.BadRequestException);
        });
        it('should throw BadRequestException if already clocked out', async () => {
            employeeRepository.findOneBy.mockResolvedValue(mockEmployee);
            attendanceRepository.findOne.mockResolvedValue(mockAttendance);
            await expect(service.clockOut(clockOutDto)).rejects.toThrow(common_1.BadRequestException);
        });
    });
    describe('search', () => {
        const searchDto = {
            employeeId: 1,
            startDate: '2023-12-01',
            endDate: '2023-12-31',
            status: attendance_entity_1.AttendanceStatus.PRESENT,
            page: 1,
            limit: 10,
            sortBy: search_attendance_dto_1.AttendanceSortField.DATE,
            sortOrder: search_attendance_dto_1.SortOrder.DESC,
        };
        it('should return paginated search results', async () => {
            const attendanceRecords = [mockAttendance];
            const totalCount = 1;
            mockQueryBuilder.getManyAndCount.mockResolvedValue([attendanceRecords, totalCount]);
            const result = await service.findWithFilters(searchDto.page, searchDto.limit, searchDto.employeeId, searchDto.startDate, searchDto.endDate, searchDto.status);
            expect(attendanceRepository.createQueryBuilder).toHaveBeenCalledWith('attendance');
            expect(mockQueryBuilder.leftJoinAndSelect).toHaveBeenCalledWith('attendance.employee', 'employee');
            expect(mockQueryBuilder.where).toHaveBeenCalledWith('1=1');
            expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith('attendance.employeeId = :employeeId', { employeeId: searchDto.employeeId });
            expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith('attendance.date >= :startDate', { startDate: searchDto.startDate });
            expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith('attendance.date <= :endDate', { endDate: searchDto.endDate });
            expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith('attendance.status = :status', { status: searchDto.status });
            expect(mockQueryBuilder.orderBy).toHaveBeenCalledWith(`attendance.${searchDto.sortBy}`, searchDto.sortOrder);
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
            const emptySearchDto = {
                page: 1,
                limit: 10,
                sortBy: search_attendance_dto_1.AttendanceSortField.DATE,
                sortOrder: search_attendance_dto_1.SortOrder.DESC,
            };
            const attendanceRecords = [mockAttendance];
            const totalCount = 1;
            mockQueryBuilder.getManyAndCount.mockResolvedValue([attendanceRecords, totalCount]);
            const result = await service.findWithFilters(emptySearchDto.page, emptySearchDto.limit);
            expect(mockQueryBuilder.where).toHaveBeenCalledWith('1=1');
            expect(mockQueryBuilder.andWhere).not.toHaveBeenCalledWith('attendance.employeeId = :employeeId', expect.any(Object));
            expect(result.data).toEqual(attendanceRecords);
        });
    });
    describe('findOne', () => {
        it('should return attendance record by id', async () => {
            attendanceRepository.findOne.mockResolvedValue(mockAttendance);
            const result = await service.findOne(1);
            expect(attendanceRepository.findOne).toHaveBeenCalledWith({
                where: { id: 1 },
                relations: ['employee'],
            });
            expect(result).toEqual(mockAttendance);
        });
        it('should throw NotFoundException if attendance record not found', async () => {
            attendanceRepository.findOne.mockResolvedValue(null);
            await expect(service.findOne(999)).rejects.toThrow(common_1.NotFoundException);
        });
    });
    describe('calculateHoursWorked', () => {
        it('should calculate hours worked correctly', () => {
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
//# sourceMappingURL=attendance.service.spec.js.map