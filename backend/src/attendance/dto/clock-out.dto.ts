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

export class ClockOutDto {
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
    example: 'Completed all tasks',
    description: 'Additional notes for clock out (optional)',
    maxLength: 500
  })
  @IsOptional()
  @IsString({ message: 'Notes must be a string' })
  @MaxLength(500, { message: 'Notes must not exceed 500 characters' })
  @SanitizeText()
  notes?: string;
}