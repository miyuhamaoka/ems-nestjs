export declare enum SortOrder {
    ASC = "ASC",
    DESC = "DESC"
}
export declare enum EmployeeSortField {
    FIRST_NAME = "firstName",
    LAST_NAME = "lastName",
    EMAIL = "email",
    POSITION = "position",
    HIRE_DATE = "hireDate",
    SALARY = "salary",
    CREATED_AT = "createdAt",
    UPDATED_AT = "updatedAt"
}
export declare class SearchEmployeeDto {
    search?: string;
    departmentId?: number;
    position?: string;
    isActive?: boolean;
    page?: number;
    limit?: number;
    sortBy?: EmployeeSortField;
    sortOrder?: SortOrder;
}
