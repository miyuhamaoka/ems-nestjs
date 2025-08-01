import { AttendanceStatus } from '../entities/attendance.entity';
export declare class CreateAttendanceDto {
    employeeId: number;
    date: string;
    clockIn?: string;
    clockOut?: string;
    status?: AttendanceStatus;
    notes?: string;
}
