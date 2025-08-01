import { AttendanceStatus } from '../entities/attendance.entity';
export declare class EmployeeAttendanceSummaryDto {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    position: string;
}
export declare class AttendanceResponseDto {
    id: number;
    employee: EmployeeAttendanceSummaryDto;
    date: string;
    clockIn?: string;
    clockOut?: string;
    status: AttendanceStatus;
    hoursWorked?: number;
    notes?: string;
    createdAt: Date;
    updatedAt: Date;
}
export declare class ClockInResponseDto {
    message: string;
    data: AttendanceResponseDto;
}
export declare class ClockOutResponseDto {
    message: string;
    data: AttendanceResponseDto;
}
export declare class CreateAttendanceResponseDto {
    message: string;
    data: AttendanceResponseDto;
}
export declare class AttendanceStatsDto {
    totalWorkingDays: number;
    daysPresent: number;
    daysAbsent: number;
    daysLate: number;
    halfDays: number;
    totalHoursWorked: number;
    averageHoursPerDay: number;
    attendanceRate: number;
}
export declare class AttendanceStatsResponseDto {
    message: string;
    data: AttendanceStatsDto;
    startDate: string;
    endDate: string;
}
