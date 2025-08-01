import { ApiProperty } from '@nestjs/swagger';
import { EmployeeResponseDto } from './employee-response.dto';

export class PaginationMeta {
  @ApiProperty({ 
    example: 1,
    description: 'Current page number'
  })
  currentPage: number;

  @ApiProperty({ 
    example: 10,
    description: 'Number of items per page'
  })
  itemsPerPage: number;

  @ApiProperty({ 
    example: 50,
    description: 'Total number of items'
  })
  totalItems: number;

  @ApiProperty({ 
    example: 5,
    description: 'Total number of pages'
  })
  totalPages: number;

  @ApiProperty({ 
    example: true,
    description: 'Whether there is a next page'
  })
  hasNextPage: boolean;

  @ApiProperty({ 
    example: false,
    description: 'Whether there is a previous page'
  })
  hasPreviousPage: boolean;
}

export class EmployeeSearchResponseDto {
  @ApiProperty({ 
    type: [EmployeeResponseDto],
    description: 'Array of employee data'
  })
  data: EmployeeResponseDto[];

  @ApiProperty({ 
    type: PaginationMeta,
    description: 'Pagination metadata'
  })
  meta: PaginationMeta;

  @ApiProperty({ 
    example: 'Employees retrieved successfully',
    description: 'Success message'
  })
  message: string;
}