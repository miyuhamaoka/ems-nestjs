import { AttendanceResponseDto } from './attendance-response.dto';
export declare class AttendancePaginationMeta {
    currentPage: number;
    itemsPerPage: number;
    totalItems: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
}
export declare class AttendanceListResponseDto {
    data: AttendanceResponseDto[];
    meta: AttendancePaginationMeta;
    message: string;
}
