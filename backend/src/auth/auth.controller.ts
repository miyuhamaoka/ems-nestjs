import {
  Controller,
  Post,
  Body,
  Get,
  UseGuards,
  Request,
} from '@nestjs/common';
import { 
  ApiTags, 
  ApiOperation, 
  ApiBearerAuth, 
  ApiResponse,
  ApiBody 
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { 
  RegisterDto, 
  LoginDto, 
  RegisterResponseDto, 
  LoginResponseDto, 
  UserResponseDto 
} from './dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @ApiOperation({ 
    summary: 'Register a new user',
    description: 'Create a new user account with email, password, and personal information. Password must meet security requirements.'
  })
  @ApiBody({ type: RegisterDto })
  @ApiResponse({ 
    status: 201, 
    description: 'User successfully registered',
    type: RegisterResponseDto
  })
  @ApiResponse({ 
    status: 409, 
    description: 'User with this email already exists',
    schema: {
      example: {
        success: false,
        error: {
          statusCode: 409,
          errorCode: 'DUPLICATE_EMAIL',
          message: 'Email john.doe@example.com is already in use',
          timestamp: '2023-01-01T00:00:00.000Z',
          path: '/auth/register'
        }
      }
    }
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Invalid input data',
    schema: {
      example: {
        success: false,
        error: {
          statusCode: 400,
          errorCode: 'VALIDATION_ERROR',
          message: 'Validation failed',
          details: [
            'Password must contain at least one uppercase letter, one lowercase letter, one number and one special character'
          ],
          timestamp: '2023-01-01T00:00:00.000Z',
          path: '/auth/register'
        }
      }
    }
  })
  async register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Post('login')
  @ApiOperation({ 
    summary: 'Login user',
    description: 'Authenticate user with email and password. Returns JWT token valid for 24 hours.'
  })
  @ApiBody({ type: LoginDto })
  @ApiResponse({ 
    status: 200, 
    description: 'User successfully logged in',
    type: LoginResponseDto
  })
  @ApiResponse({ 
    status: 401, 
    description: 'Invalid credentials',
    schema: {
      example: {
        success: false,
        error: {
          statusCode: 401,
          errorCode: 'INVALID_CREDENTIALS',
          message: 'Invalid email or password',
          timestamp: '2023-01-01T00:00:00.000Z',
          path: '/auth/login'
        }
      }
    }
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Invalid input data',
    schema: {
      example: {
        success: false,
        error: {
          statusCode: 400,
          errorCode: 'VALIDATION_ERROR',
          message: 'Validation failed',
          details: [
            'Please provide a valid email address'
          ],
          timestamp: '2023-01-01T00:00:00.000Z',
          path: '/auth/login'
        }
      }
    }
  })
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ 
    summary: 'Get user profile',
    description: 'Retrieve the authenticated user\'s profile information. Requires valid JWT token.'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'User profile retrieved successfully',
    type: UserResponseDto
  })
  @ApiResponse({ 
    status: 401, 
    description: 'Unauthorized - Invalid or missing JWT token',
    schema: {
      example: {
        success: false,
        error: {
          statusCode: 401,
          errorCode: 'UNAUTHORIZED',
          message: 'Unauthorized',
          timestamp: '2023-01-01T00:00:00.000Z',
          path: '/auth/profile'
        }
      }
    }
  })
  getProfile(@Request() req) {
    return req.user;
  }
}