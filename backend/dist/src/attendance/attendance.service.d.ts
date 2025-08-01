import { Repository } from 'typeorm';
import { Attendance, AttendanceStatus } from './entities/attendance.entity';
import { Employee } from '../employees/entities/employee.entity';
import { CreateAttendanceDto } from './dto/create-attendance.dto';
import { UpdateAttendanceDto } from './dto/update-attendance.dto';
import { ClockInDto } from './dto/clock-in.dto';
import { ClockOutDto } from './dto/clock-out.dto';
export declare class AttendanceService {
    private attendanceRepository;
    private employeeRepository;
    constructor(attendanceRepository: Repository<Attendance>, employeeRepository: Repository<Employee>);
    create(createAttendanceDto: CreateAttendanceDto): Promise<Attendance>;
    findAll(): Promise<Attendance[]>;
    findOne(id: number): Promise<Attendance>;
    findByEmployee(employeeId: number): Promise<Attendance[]>;
    findByDateRange(startDate: string, endDate: string): Promise<Attendance[]>;
    update(id: number, updateAttendanceDto: UpdateAttendanceDto): Promise<Attendance>;
    remove(id: number): Promise<void>;
    clockIn(clockInDto: ClockInDto): Promise<Attendance>;
    clockOut(clockOutDto: ClockOutDto): Promise<Attendance>;
    getEmployeeAttendanceStats(employeeId: number, startDate?: string, endDate?: string): Promise<{
        employee: Employee;
        totalDays: number;
        presentDays: number;
        absentDays: number;
        lateDays: number;
        halfDays: number;
        totalHoursWorked: number;
        averageHoursPerDay: number;
        attendanceRate: number;
    }>;
    getOverallAttendanceStats(startDate?: string, endDate?: string): Promise<{
        totalEmployees: number;
        totalAttendanceRecords: number;
        averageAttendanceRate: number;
        totalHoursWorked: number;
        statusBreakdown: {
            present: number;
            absent: number;
            late: number;
            halfDay: number;
        };
    }>;
    getTodayAttendance(employeeId: number): Promise<Attendance | null>;
    findWithFilters(page?: number, limit?: number, employeeId?: number, startDate?: string, endDate?: string, status?: AttendanceStatus): Promise<{
        data: Attendance[];
        meta: {
            currentPage: number;
            itemsPerPage: number;
            totalItems: number;
            totalPages: number;
            hasNextPage: boolean;
            hasPreviousPage: boolean;
        };
    }>;
    getMonthlyReport(employeeId: number, year: number, month: number): Promise<{
        employee: Employee;
        year: number;
        month: number;
        workingDays: number;
        attendanceRecords: Attendance[];
        summary: {
            presentDays: number;
            absentDays: number;
            lateDays: number;
            halfDays: number;
            totalHoursWorked: number;
            averageHoursPerDay: number;
            attendanceRate: number;
        };
    }>;
    private calculateHoursWorked;
    private calculateWorkingDays;
}
