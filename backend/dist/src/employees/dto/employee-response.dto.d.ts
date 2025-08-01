export declare class DepartmentSummaryDto {
    id: number;
    name: string;
    description: string;
}
export declare class EmployeeResponseDto {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    position: string;
    hireDate: string;
    salary?: number;
    isActive: boolean;
    department?: DepartmentSummaryDto;
    createdAt: Date;
    updatedAt: Date;
}
export declare class CreateEmployeeResponseDto {
    message: string;
    data: EmployeeResponseDto;
}
export declare class UpdateEmployeeResponseDto {
    message: string;
    data: EmployeeResponseDto;
}
export declare class DeleteEmployeeResponseDto {
    message: string;
    employeeId: number;
}
