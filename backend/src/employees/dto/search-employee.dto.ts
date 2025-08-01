import { 
  IsOptional, 
  IsString, 
  IsNumber, 
  Min, 
  Max,
  IsEnum,
  IsBoolean,
  MaxLength,
  IsPositive
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { SanitizeText, SanitizeSql } from '../../common/decorators/sanitize.decorator';

export enum SortOrder {
  ASC = 'ASC',
  DESC = 'DESC',
}

export enum EmployeeSortField {
  FIRST_NAME = 'firstName',
  LAST_NAME = 'lastName',
  EMAIL = 'email',
  POSITION = 'position',
  HIRE_DATE = 'hireDate',
  SALARY = 'salary',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt'
}

export class SearchEmployeeDto {
  @ApiPropertyOptional({ 
    description: 'Search term for name or email (case-insensitive)', 
    example: 'john',
    maxLength: 100
  })
  @IsOptional()
  @IsString({ message: 'Search term must be a string' })
  @MaxLength(100, { message: 'Search term must not exceed 100 characters' })
  @SanitizeSql()
  @SanitizeText()
  search?: string;

  @ApiPropertyOptional({ 
    description: 'Filter by department ID', 
    example: 1,
    minimum: 1
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'Department ID must be a number' })
  @IsPositive({ message: 'Department ID must be a positive number' })
  departmentId?: number;

  @ApiPropertyOptional({ 
    description: 'Filter by position (case-insensitive)', 
    example: 'Software Engineer',
    maxLength: 100
  })
  @IsOptional()
  @IsString({ message: 'Position must be a string' })
  @MaxLength(100, { message: 'Position must not exceed 100 characters' })
  @SanitizeText()
  position?: string;

  @ApiPropertyOptional({ 
    description: 'Filter by active status', 
    example: true,
    default: true
  })
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean({ message: 'isActive must be a boolean value' })
  isActive?: boolean = true;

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
    enum: EmployeeSortField,
    example: EmployeeSortField.FIRST_NAME,
    default: EmployeeSortField.FIRST_NAME
  })
  @IsOptional()
  @IsEnum(EmployeeSortField, { message: 'Invalid sort field' })
  sortBy?: EmployeeSortField = EmployeeSortField.FIRST_NAME;

  @ApiPropertyOptional({ 
    description: 'Sort order (ascending or descending)', 
    enum: SortOrder,
    example: SortOrder.ASC,
    default: SortOrder.ASC
  })
  @IsOptional()
  @IsEnum(SortOrder, { message: 'Sort order must be ASC or DESC' })
  sortOrder?: SortOrder = SortOrder.ASC;
}