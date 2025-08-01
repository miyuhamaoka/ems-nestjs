import { AttendanceStatus } from '../entities/attendance.entity';
export declare enum AttendanceSortField {
    DATE = "date",
    CLOCK_IN = "clockIn",
    CLOCK_OUT = "clockOut",
    HOURS_WORKED = "hoursWorked",
    STATUS = "status",
    CREATED_AT = "createdAt"
}
export declare enum SortOrder {
    ASC = "ASC",
    DESC = "DESC"
}
export declare class SearchAttendanceDto {
    employeeId?: number;
    startDate?: string;
    endDate?: string;
    status?: AttendanceStatus;
    page?: number;
    limit?: number;
    sortBy?: AttendanceSortField;
    sortOrder?: SortOrder;
}
