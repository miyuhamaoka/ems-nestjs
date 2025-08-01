import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from './register.dto';

export class UserResponseDto {
  @ApiProperty({ 
    example: 1,
    description: 'User ID'
  })
  id: number;

  @ApiProperty({ 
    example: 'john.doe@example.com',
    description: 'User email address'
  })
  email: string;

  @ApiProperty({ 
    example: 'John',
    description: 'User first name'
  })
  firstName: string;

  @ApiProperty({ 
    example: 'Doe',
    description: 'User last name'
  })
  lastName: string;

  @ApiProperty({ 
    example: 'user',
    description: 'User role',
    enum: UserRole
  })
  role: UserRole;

  @ApiProperty({ 
    example: true,
    description: 'Whether the user account is active'
  })
  isActive: boolean;

  @ApiProperty({ 
    example: '2023-01-01T00:00:00.000Z',
    description: 'Account creation timestamp'
  })
  createdAt: Date;

  @ApiProperty({ 
    example: '2023-01-01T00:00:00.000Z',
    description: 'Account last update timestamp'
  })
  updatedAt: Date;
}

export class AuthResponseDto {
  @ApiProperty({ 
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
    description: 'JWT access token (valid for 24 hours)'
  })
  access_token: string;

  @ApiProperty({ 
    type: UserResponseDto,
    description: 'User information'
  })
  user: UserResponseDto;
}

export class LoginResponseDto extends AuthResponseDto {
  @ApiProperty({ 
    example: 'Login successful',
    description: 'Success message'
  })
  message: string;
}

export class RegisterResponseDto extends AuthResponseDto {
  @ApiProperty({ 
    example: 'User registered successfully',
    description: 'Success message'
  })
  message: string;
}