import { HttpException, HttpStatus } from '@nestjs/common';

/**
 * Base business exception class for custom application errors
 * Provides structured error information for consistent error handling
 */
export class BusinessException extends HttpException {
  constructor(
    message: string,
    statusCode: HttpStatus,
    public readonly errorCode: string,
    public readonly details?: any,
  ) {
    super(
      {
        statusCode,
        errorCode,
        message,
        timestamp: new Date().toISOString(),
        details,
      },
      statusCode,
    );
  }
}

/**
 * User not found exception
 */
export class UserNotFoundException extends BusinessException {
  constructor(userId: number) {
    super(
      `User with ID ${userId} not found`,
      HttpStatus.NOT_FOUND,
      'USER_NOT_FOUND',
      { userId },
    );
  }
}

/**
 * Employee not found exception
 */
export class EmployeeNotFoundException extends BusinessException {
  constructor(employeeId: number) {
    super(
      `Employee with ID ${employeeId} not found`,
      HttpStatus.NOT_FOUND,
      'EMPLOYEE_NOT_FOUND',
      { employeeId },
    );
  }
}

/**
 * Department not found exception
 */
export class DepartmentNotFoundException extends BusinessException {
  constructor(departmentId: number) {
    super(
      `Department with ID ${departmentId} not found`,
      HttpStatus.NOT_FOUND,
      'DEPARTMENT_NOT_FOUND',
      { departmentId },
    );
  }
}

/**
 * Attendance record not found exception
 */
export class AttendanceNotFoundException extends BusinessException {
  constructor(attendanceId: number) {
    super(
      `Attendance record with ID ${attendanceId} not found`,
      HttpStatus.NOT_FOUND,
      'ATTENDANCE_NOT_FOUND',
      { attendanceId },
    );
  }
}

/**
 * Duplicate email exception
 */
export class DuplicateEmailException extends BusinessException {
  constructor(email: string, entityType: 'user' | 'employee' = 'user') {
    super(
      `${entityType === 'user' ? 'User' : 'Employee'} with email ${email} already exists`,
      HttpStatus.CONFLICT,
      'DUPLICATE_EMAIL',
      { email, entityType },
    );
  }
}

/**
 * Duplicate department name exception
 */
export class DuplicateDepartmentNameException extends BusinessException {
  constructor(name: string) {
    super(
      `Department with name '${name}' already exists`,
      HttpStatus.CONFLICT,
      'DUPLICATE_DEPARTMENT_NAME',
      { name },
    );
  }
}

/**
 * Invalid credentials exception
 */
export class InvalidCredentialsException extends BusinessException {
  constructor() {
    super(
      'Invalid email or password',
      HttpStatus.UNAUTHORIZED,
      'INVALID_CREDENTIALS',
    );
  }
}

/**
 * Account inactive exception
 */
export class AccountInactiveException extends BusinessException {
  constructor(email: string) {
    super(
      'Account is inactive',
      HttpStatus.FORBIDDEN,
      'ACCOUNT_INACTIVE',
      { email },
    );
  }
}

/**
 * Department has employees exception (cannot delete)
 */
export class DepartmentHasEmployeesException extends BusinessException {
  constructor(departmentId: number, employeeCount: number) {
    super(
      `Cannot delete department. It has ${employeeCount} active employee(s)`,
      HttpStatus.BAD_REQUEST,
      'DEPARTMENT_HAS_EMPLOYEES',
      { departmentId, employeeCount },
    );
  }
}

/**
 * Attendance already exists exception
 */
export class AttendanceAlreadyExistsException extends BusinessException {
  constructor(employeeId: number, date: string) {
    super(
      `Attendance record already exists for employee ${employeeId} on ${date}`,
      HttpStatus.CONFLICT,
      'ATTENDANCE_ALREADY_EXISTS',
      { employeeId, date },
    );
  }
}

/**
 * Clock out without clock in exception
 */
export class ClockOutWithoutClockInException extends BusinessException {
  constructor(employeeId: number, date: string) {
    super(
      `Cannot clock out without clocking in first for employee ${employeeId} on ${date}`,
      HttpStatus.BAD_REQUEST,
      'CLOCK_OUT_WITHOUT_CLOCK_IN',
      { employeeId, date },
    );
  }
}

/**
 * Already clocked in exception
 */
export class AlreadyClockedInException extends BusinessException {
  constructor(employeeId: number, date: string) {
    super(
      `Employee ${employeeId} has already clocked in on ${date}`,
      HttpStatus.CONFLICT,
      'ALREADY_CLOCKED_IN',
      { employeeId, date },
    );
  }
}

/**
 * Already clocked out exception
 */
export class AlreadyClockedOutException extends BusinessException {
  constructor(employeeId: number, date: string) {
    super(
      `Employee ${employeeId} has already clocked out on ${date}`,
      HttpStatus.CONFLICT,
      'ALREADY_CLOCKED_OUT',
      { employeeId, date },
    );
  }
}

/**
 * Insufficient permissions exception
 */
export class InsufficientPermissionsException extends BusinessException {
  constructor(requiredRole: string, userRole: string) {
    super(
      `Insufficient permissions. Required: ${requiredRole}, Current: ${userRole}`,
      HttpStatus.FORBIDDEN,
      'INSUFFICIENT_PERMISSIONS',
      { requiredRole, userRole },
    );
  }
}

/**
 * Database operation failed exception
 */
export class DatabaseOperationFailedException extends BusinessException {
  constructor(operation: string, entity: string, details?: any) {
    super(
      `Database ${operation} operation failed for ${entity}`,
      HttpStatus.INTERNAL_SERVER_ERROR,
      'DATABASE_OPERATION_FAILED',
      { operation, entity, details },
    );
  }
}