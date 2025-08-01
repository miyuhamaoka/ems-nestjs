import { Employee } from '../../employees/entities/employee.entity';
export declare class Department {
    id: number;
    name: string;
    description: string;
    isActive: boolean;
    employees: Employee[];
    createdAt: Date;
    updatedAt: Date;
}
