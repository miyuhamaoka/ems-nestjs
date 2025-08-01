import { EmployeeResponseDto } from './employee-response.dto';
export declare class PaginationMeta {
    currentPage: number;
    itemsPerPage: number;
    totalItems: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
}
export declare class EmployeeSearchResponseDto {
    data: EmployeeResponseDto[];
    meta: PaginationMeta;
    message: string;
}
