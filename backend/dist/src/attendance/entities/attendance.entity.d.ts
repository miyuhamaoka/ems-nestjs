import { Employee } from '../../employees/entities/employee.entity';
export declare enum AttendanceStatus {
    PRESENT = "present",
    ABSENT = "absent",
    LATE = "late",
    HALF_DAY = "half_day"
}
export declare class Attendance {
    id: number;
    employeeId: number;
    date: Date;
    clockIn: string;
    clockOut: string;
    status: AttendanceStatus;
    hoursWorked: number;
    notes: string;
    employee: Employee;
    createdAt: Date;
    updatedAt: Date;
}
