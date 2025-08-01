import { 
  IsEmail, 
  IsNotEmpty, 
  IsString, 
  MinLength, 
  MaxLength,
  Matches,
  IsOptional,
  IsEnum
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { SanitizeEmail, SanitizeText } from '../../common/decorators/sanitize.decorator';

export enum UserRole {
  ADMIN = 'admin',
  USER = 'user'
}

export class RegisterDto {
  @ApiProperty({ 
    example: 'john.doe@example.com',
    description: 'User email address (must be unique)'
  })
  @IsEmail({}, { message: 'Please provide a valid email address' })
  @IsNotEmpty({ message: 'Email is required' })
  @MaxLength(255, { message: 'Email must not exceed 255 characters' })
  @SanitizeEmail()
  email: string;

  @ApiProperty({ 
    example: 'SecurePass123!',
    description: 'Password (minimum 8 characters, must contain uppercase, lowercase, number and special character)',
    minLength: 8,
    maxLength: 128
  })
  @IsString({ message: 'Password must be a string' })
  @MinLength(8, { message: 'Password must be at least 8 characters long' })
  @MaxLength(128, { message: 'Password must not exceed 128 characters' })
  @Matches(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
    { message: 'Password must contain at least one uppercase letter, one lowercase letter, one number and one special character' }
  )
  @SanitizeText()
  password: string;

  @ApiProperty({ 
    example: 'John',
    description: 'User first name',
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
    description: 'User last name',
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

  @ApiPropertyOptional({ 
    example: 'user',
    description: 'User role (defaults to user)',
    enum: UserRole,
    default: UserRole.USER
  })
  @IsOptional()
  @IsEnum(UserRole, { message: 'Role must be either admin or user' })
  role?: UserRole = UserRole.USER;
}