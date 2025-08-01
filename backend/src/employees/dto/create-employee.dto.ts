import { 
  IsNotEmpty, 
  IsString, 
  IsEmail, 
  IsOptional, 
  IsNumber, 
  IsDateString,
  MaxLength,
  MinLength,
  Matches,
  Min,
  Max,
  IsPositive
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { SanitizeEmail, SanitizeText, SanitizePhone } from '../../common/decorators/sanitize.decorator';

export class CreateEmployeeDto {
  @ApiProperty({ 
    example: 'John',
    description: 'Employee first name',
    minLength: 1,
    maxLength: 50
  })
  @IsString({ message: 'First name must be a string' })
  @IsNotEmpty({ message: 'First name is required' })
  @MinLength(1, { message: 'First name cannot be empty' })
  @MaxLength(50, { message: 'First name must not exceed 50 characters' })
  @Matches(/^[a-zA-Z\s\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]+$/, { 
    message: 'First name must contain only letters and spaces' 
  })
  @SanitizeText()
  firstName: string;

  @ApiProperty({ 
    example: 'Doe',
    description: 'Employee last name',
    minLength: 1,
    maxLength: 50
  })
  @IsString({ message: 'Last name must be a string' })
  @IsNotEmpty({ message: 'Last name is required' })
  @MinLength(1, { message: 'Last name cannot be empty' })
  @MaxLength(50, { message: 'Last name must not exceed 50 characters' })
  @Matches(/^[a-zA-Z\s\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]+$/, { 
    message: 'Last name must contain only letters and spaces' 
  })
  @SanitizeText()
  lastName: string;

  @ApiProperty({ 
    example: 'john.doe@company.com',
    description: 'Employee email address (must be unique)'
  })
  @IsEmail({}, { message: 'Please provide a valid email address' })
  @IsNotEmpty({ message: 'Email is required' })
  @MaxLength(255, { message: 'Email must not exceed 255 characters' })
  @SanitizeEmail()
  email: string;

  @ApiPropertyOptional({ 
    example: '+81-90-1234-5678',
    description: 'Employee phone number (optional)',
    maxLength: 20
  })
  @IsOptional()
  @IsString({ message: 'Phone must be a string' })
  @MaxLength(20, { message: 'Phone number must not exceed 20 characters' })
  @Matches(/^[\+]?[0-9\-\(\)\s]+$/, { 
    message: 'Phone number must contain only numbers, spaces, hyphens, parentheses, and plus sign' 
  })
  @SanitizePhone()
  phone?: string;

  @ApiProperty({ 
    example: 'Software Engineer',
    description: 'Employee position/job title',
    minLength: 1,
    maxLength: 100
  })
  @IsString({ message: 'Position must be a string' })
  @IsNotEmpty({ message: 'Position is required' })
  @MinLength(1, { message: 'Position cannot be empty' })
  @MaxLength(100, { message: 'Position must not exceed 100 characters' })
  @SanitizeText()
  position: string;

  @ApiProperty({ 
    example: '2023-01-15',
    description: 'Employee hire date (YYYY-MM-DD format)'
  })
  @IsDateString({}, { message: 'Hire date must be a valid date in YYYY-MM-DD format' })
  @IsNotEmpty({ message: 'Hire date is required' })
  @SanitizeText()
  hireDate: string;

  @ApiPropertyOptional({ 
    example: 75000,
    description: 'Employee salary (optional, must be positive)',
    minimum: 0,
    maximum: 10000000
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'Salary must be a number' })
  @IsPositive({ message: 'Salary must be a positive number' })
  @Min(0, { message: 'Salary cannot be negative' })
  @Max(10000000, { message: 'Salary cannot exceed 10,000,000' })
  salary?: number;

  @ApiPropertyOptional({ 
    example: 1,
    description: 'Department ID (optional, must be a valid department)',
    minimum: 1
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'Department ID must be a number' })
  @IsPositive({ message: 'Department ID must be a positive number' })
  departmentId?: number;
}