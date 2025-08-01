import { 
  IsNotEmpty, 
  IsNumber, 
  IsDateString, 
  IsOptional, 
  IsString, 
  IsEnum,
  IsPositive,
  MaxLength,
  Matches
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { AttendanceStatus } from '../entities/attendance.entity';
import { SanitizeText } from '../../common/decorators/sanitize.decorator';

export class CreateAttendanceDto {
  @ApiProperty({ 
    example: 1,
    description: 'Employee ID',
    minimum: 1
  })
  @Type(() => Number)
  @IsNumber({}, { message: 'Employee ID must be a number' })
  @IsNotEmpty({ message: 'Employee ID is required' })
  @IsPositive({ message: 'Employee ID must be a positive number' })
  employeeId: number;

  @ApiProperty({ 
    example: '2023-12-01',
    description: 'Attendance date (YYYY-MM-DD format)'
  })
  @IsDateString({}, { message: 'Date must be a valid date in YYYY-MM-DD format' })
  @IsNotEmpty({ message: 'Date is required' })
  @SanitizeText()
  date: string;

  @ApiPropertyOptional({ 
    example: '09:00',
    description: 'Clock in time (HH:MM format)'
  })
  @IsOptional()
  @IsString({ message: 'Clock in time must be a string' })
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, { 
    message: 'Clock in time must be in HH:MM format (24-hour)' 
  })
  @SanitizeText()
  clockIn?: string;

  @ApiPropertyOptional({ 
    example: '17:00',
    description: 'Clock out time (HH:MM format)'
  })
  @IsOptional()
  @IsString({ message: 'Clock out time must be a string' })
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, { 
    message: 'Clock out time must be in HH:MM format (24-hour)' 
  })
  @SanitizeText()
  clockOut?: string;

  @ApiPropertyOptional({ 
    enum: AttendanceStatus, 
    example: AttendanceStatus.PRESENT,
    description: 'Attendance status',
    default: AttendanceStatus.PRESENT
  })
  @IsOptional()
  @IsEnum(AttendanceStatus, { message: 'Invalid attendance status' })
  status?: AttendanceStatus = AttendanceStatus.PRESENT;

  @ApiPropertyOptional({ 
    example: 'Late due to traffic',
    description: 'Additional notes (optional)',
    maxLength: 500
  })
  @IsOptional()
  @IsString({ message: 'Notes must be a string' })
  @MaxLength(500, { message: 'Notes must not exceed 500 characters' })
  @SanitizeText()
  notes?: string;
}