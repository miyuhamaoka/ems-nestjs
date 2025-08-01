import { Department } from '../../departments/entities/department.entity';
import { Attendance } from '../../attendance/entities/attendance.entity';
export declare class Employee {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    position: string;
    hireDate: Date;
    salary: number;
    isActive: boolean;
    departmentId: number;
    department: Department;
    attendances: Attendance[];
    createdAt: Date;
    updatedAt: Date;
    get fullName(): string;
}
