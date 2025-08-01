import { HttpStatus } from '@nestjs/common';
import {
  BusinessException,
  UserNotFoundException,
  EmployeeNotFoundException,
  DuplicateEmailException,
  InvalidCredentialsException,
} from '../business.exception';

describe('BusinessException', () => {
  it('should create a business exception with correct properties', () => {
    const exception = new BusinessException(
      'Test message',
      HttpStatus.BAD_REQUEST,
      'TEST_ERROR',
      { testData: 'value' }
    );

    expect(exception.message).toBe('Test message');
    expect(exception.getStatus()).toBe(HttpStatus.BAD_REQUEST);
    expect(exception.errorCode).toBe('TEST_ERROR');
    expect(exception.details).toEqual({ testData: 'value' });
  });

  it('should create UserNotFoundException with correct properties', () => {
    const exception = new UserNotFoundException(123);

    expect(exception.message).toBe('User with ID 123 not found');
    expect(exception.getStatus()).toBe(HttpStatus.NOT_FOUND);
    expect(exception.errorCode).toBe('USER_NOT_FOUND');
    expect(exception.details).toEqual({ userId: 123 });
  });

  it('should create EmployeeNotFoundException with correct properties', () => {
    const exception = new EmployeeNotFoundException(456);

    expect(exception.message).toBe('Employee with ID 456 not found');
    expect(exception.getStatus()).toBe(HttpStatus.NOT_FOUND);
    expect(exception.errorCode).toBe('EMPLOYEE_NOT_FOUND');
    expect(exception.details).toEqual({ employeeId: 456 });
  });

  it('should create DuplicateEmailException with correct properties', () => {
    const exception = new DuplicateEmailException('test@example.com', 'user');

    expect(exception.message).toBe('User with email test@example.com already exists');
    expect(exception.getStatus()).toBe(HttpStatus.CONFLICT);
    expect(exception.errorCode).toBe('DUPLICATE_EMAIL');
    expect(exception.details).toEqual({ 
      email: 'test@example.com', 
      entityType: 'user' 
    });
  });

  it('should create InvalidCredentialsException with correct properties', () => {
    const exception = new InvalidCredentialsException();

    expect(exception.message).toBe('Invalid email or password');
    expect(exception.getStatus()).toBe(HttpStatus.UNAUTHORIZED);
    expect(exception.errorCode).toBe('INVALID_CREDENTIALS');
  });
});