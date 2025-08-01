import { 
  IsNotEmpty, 
  IsNumber, 
  IsOptional, 
  IsString,
  IsPositive,
  MaxLength
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { SanitizeText } from '../../common/decorators/sanitize.decorator';

export class ClockInDto {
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

  @ApiPropertyOptional({ 
    example: 'Started early today',
    description: 'Additional notes for clock in (optional)',
    maxLength: 500
  })
  @IsOptional()
  @IsString({ message: 'Notes must be a string' })
  @MaxLength(500, { message: 'Notes must not exceed 500 characters' })
  @SanitizeText()
  notes?: string;
}