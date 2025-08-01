/**
 * Standard API response interface for successful operations
 */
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

/**
 * Standard API error response interface
 */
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

/**
 * Pagination metadata interface
 */
export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

/**
 * Search response interface with pagination
 */
export interface SearchResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

/**
 * Helper function to create successful API response
 */
export function createSuccessResponse<T>(
  data: T,
  meta?: Partial<PaginationMeta>,
): ApiResponse<T> {
  return {
    success: true,
    data,
    ...(meta && { meta }),
  };
}

/**
 * Helper function to create paginated response
 */
export function createPaginatedResponse<T>(
  data: T[],
  total: number,
  page: number,
  limit: number,
): ApiResponse<T[]> {
  const totalPages = Math.ceil(total / limit);
  
  return {
    success: true,
    data,
    meta: {
      total,
      page,
      limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    },
  };
}