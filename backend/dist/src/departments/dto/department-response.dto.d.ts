export declare class EmployeeSummaryDto {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    position: string;
}
export declare class DepartmentResponseDto {
    id: number;
    name: string;
    description?: string;
    isActive: boolean;
    employeeCount: number;
    employees?: EmployeeSummaryDto[];
    createdAt: Date;
    updatedAt: Date;
}
export declare class CreateDepartmentResponseDto {
    message: string;
    data: DepartmentResponseDto;
}
export declare class UpdateDepartmentResponseDto {
    message: string;
    data: DepartmentResponseDto;
}
export declare class DeleteDepartmentResponseDto {
    message: string;
    departmentId: number;
}
export declare class DepartmentListResponseDto {
    data: DepartmentResponseDto[];
    message: string;
}
