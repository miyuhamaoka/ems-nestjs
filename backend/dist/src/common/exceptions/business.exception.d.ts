import { HttpException, HttpStatus } from '@nestjs/common';
export declare class BusinessException extends HttpException {
    readonly errorCode: string;
    readonly details?: any;
    constructor(message: string, statusCode: HttpStatus, errorCode: string, details?: any);
}
export declare class UserNotFoundException extends BusinessException {
    constructor(userId: number);
}
export declare class EmployeeNotFoundException extends BusinessException {
    constructor(employeeId: number);
}
export declare class DepartmentNotFoundException extends BusinessException {
    constructor(departmentId: number);
}
export declare class AttendanceNotFoundException extends BusinessException {
    constructor(attendanceId: number);
}
export declare class DuplicateEmailException extends BusinessException {
    constructor(email: string, entityType?: 'user' | 'employee');
}
export declare class DuplicateDepartmentNameException extends BusinessException {
    constructor(name: string);
}
export declare class InvalidCredentialsException extends BusinessException {
    constructor();
}
export declare class AccountInactiveException extends BusinessException {
    constructor(email: string);
}
export declare class DepartmentHasEmployeesException extends BusinessException {
    constructor(departmentId: number, employeeCount: number);
}
export declare class AttendanceAlreadyExistsException extends BusinessException {
    constructor(employeeId: number, date: string);
}
export declare class ClockOutWithoutClockInException extends BusinessException {
    constructor(employeeId: number, date: string);
}
export declare class AlreadyClockedInException extends BusinessException {
    constructor(employeeId: number, date: string);
}
export declare class AlreadyClockedOutException extends BusinessException {
    constructor(employeeId: number, date: string);
}
export declare class InsufficientPermissionsException extends BusinessException {
    constructor(requiredRole: string, userRole: string);
}
export declare class DatabaseOperationFailedException extends BusinessException {
    constructor(operation: string, entity: string, details?: any);
}
