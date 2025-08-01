export interface ApiResponse<T = any> {
    success: true;
    data: T;
    meta?: {
        total?: number;
        page?: number;
        limit?: number;
        totalPages?: number;
        hasNextPage?: boolean;
        hasPreviousPage?: boolean;
    };
}
export interface ApiErrorResponse {
    success: false;
    error: {
        statusCode: number;
        errorCode: string;
        message: string;
        timestamp: string;
        path: string;
        details?: any;
    };
}
export interface PaginationMeta {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
}
export interface SearchResponse<T> {
    data: T[];
    meta: PaginationMeta;
}
export declare function createSuccessResponse<T>(data: T, meta?: Partial<PaginationMeta>): ApiResponse<T>;
export declare function createPaginatedResponse<T>(data: T[], total: number, page: number, limit: number): ApiResponse<T[]>;
