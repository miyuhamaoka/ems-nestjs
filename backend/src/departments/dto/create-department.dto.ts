import { 
  IsNotEmpty, 
  IsString, 
  IsOptional, 
  MaxLength, 
  MinLength,
  Matches
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { SanitizeText } from '../../common/decorators/sanitize.decorator';

export class CreateDepartmentDto {
  @ApiProperty({ 
    example: 'Engineering',
    description: 'Department name (must be unique)',
    minLength: 1,
    maxLength: 100
  })
  @IsString({ message: 'Department name must be a string' })
  @IsNotEmpty({ message: 'Department name is required' })
  @MinLength(1, { message: 'Department name cannot be empty' })
  @MaxLength(100, { message: 'Department name must not exceed 100 characters' })
  @Matches(/^[a-zA-Z0-9\s\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF&\-\.]+$/, { 
    message: 'Department name must contain only letters, numbers, spaces, and basic punctuation' 
  })
  @SanitizeText()
  name: string;

  @ApiPropertyOptional({ 
    example: 'Software development and engineering department',
    description: 'Department description (optional)',
    maxLength: 500
  })
  @IsOptional()
  @IsString({ message: 'Department description must be a string' })
  @MaxLength(500, { message: 'Department description must not exceed 500 characters' })
  @SanitizeText()
  description?: string;
}