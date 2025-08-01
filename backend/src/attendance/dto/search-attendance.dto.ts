import { 
  IsOptional, 
  IsNumber, 
  IsDateString,
  IsEnum,
  Min,
  Max,
  IsPositive
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { AttendanceStatus } from '../entities/attendance.entity';
import { SanitizeText } from '../../common/decorators/sanitize.decorator';

export enum AttendanceSortField {
  DATE = 'date',
  CLOCK_IN = 'clockIn',
  CLOCK_OUT = 'clockOut',
  HOURS_WORKED = 'hoursWorked',
  STATUS = 'status',
  CREATED_AT = 'createdAt'
}

export enum SortOrder {
  ASC = 'ASC',
  DESC = 'DESC'
}

export class SearchAttendanceDto {
  @ApiPropertyOptional({ 
    description: 'Filter by employee ID', 
    example: 1,
    minimum: 1
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'Employee ID must be a number' })
  @IsPositive({ message: 'Employee ID must be a positive number' })
  employeeId?: number;

  @ApiPropertyOptional({ 
    description: 'Filter by start date (YYYY-MM-DD)', 
    example: '2023-12-01'
  })
  @IsOptional()
  @IsDateString({}, { message: 'Start date must be a valid date in YYYY-MM-DD format' })
  @SanitizeText()
  startDate?: string;

  @ApiPropertyOptional({ 
    description: 'Filter by end date (YYYY-MM-DD)', 
    example: '2023-12-31'
  })
  @IsOptional()
  @IsDateString({}, { message: 'End date must be a valid date in YYYY-MM-DD format' })
  @SanitizeText()
  endDate?: string;

  @ApiPropertyOptional({ 
    description: 'Filter by attendance status', 
    enum: AttendanceStatus,
    example: AttendanceStatus.PRESENT
  })
  @IsOptional()
  @IsEnum(AttendanceStatus, { message: 'Invalid attendance status' })
  status?: AttendanceStatus;

  @ApiPropertyOptional({ 
    description: 'Page number for pagination', 
    example: 1,
    minimum: 1,
    default: 1
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'Page must be a number' })
  @Min(1, { message: 'Page must be at least 1' })
  page?: number = 1;

  @ApiPropertyOptional({ 
    description: 'Number of items per page (max 100)', 
    example: 10,
    minimum: 1,
    maximum: 100,
    default: 10
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'Limit must be a number' })
  @Min(1, { message: 'Limit must be at least 1' })
  @Max(100, { message: 'Limit cannot exceed 100' })
  limit?: number = 10;

  @ApiPropertyOptional({ 
    description: 'Field to sort by', 
    enum: AttendanceSortField,
    example: AttendanceSortField.DATE,
    default: AttendanceSortField.DATE
  })
  @IsOptional()
  @IsEnum(AttendanceSortField, { message: 'Invalid sort field' })
  sortBy?: AttendanceSortField = AttendanceSortField.DATE;

  @ApiPropertyOptional({ 
    description: 'Sort order (ascending or descending)', 
    enum: SortOrder,
    example: SortOrder.DESC,
    default: SortOrder.DESC
  })
  @IsOptional()
  @IsEnum(SortOrder, { message: 'Sort order must be ASC or DESC' })
  sortOrder?: SortOrder = SortOrder.DESC;
}