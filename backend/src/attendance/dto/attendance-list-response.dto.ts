import { ApiProperty } from '@nestjs/swagger';
import { AttendanceResponseDto } from './attendance-response.dto';

export class AttendancePaginationMeta {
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

export class AttendanceListResponseDto {
  @ApiProperty({ 
    type: [AttendanceResponseDto],
    description: 'Array of attendance records'
  })
  data: AttendanceResponseDto[];

  @ApiProperty({ 
    type: AttendancePaginationMeta,
    description: 'Pagination metadata'
  })
  meta: AttendancePaginationMeta;

  @ApiProperty({ 
    example: 'Attendance records retrieved successfully',
    description: 'Success message'
  })
  message: string;
}