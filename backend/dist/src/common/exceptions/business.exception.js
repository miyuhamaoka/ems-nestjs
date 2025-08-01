"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DatabaseOperationFailedException = exports.InsufficientPermissionsException = exports.AlreadyClockedOutException = exports.AlreadyClockedInException = exports.ClockOutWithoutClockInException = exports.AttendanceAlreadyExistsException = exports.DepartmentHasEmployeesException = exports.AccountInactiveException = exports.InvalidCredentialsException = exports.DuplicateDepartmentNameException = exports.DuplicateEmailException = exports.AttendanceNotFoundException = exports.DepartmentNotFoundException = exports.EmployeeNotFoundException = exports.UserNotFoundException = exports.BusinessException = void 0;
const common_1 = require("@nestjs/common");
class BusinessException extends common_1.HttpException {
    constructor(message, statusCode, errorCode, details) {
        super({
            statusCode,
            errorCode,
            message,
            timestamp: new Date().toISOString(),
            details,
        }, statusCode);
        this.errorCode = errorCode;
        this.details = details;
    }
}
exports.BusinessException = BusinessException;
class UserNotFoundException extends BusinessException {
    constructor(userId) {
        super(`User with ID ${userId} not found`, common_1.HttpStatus.NOT_FOUND, 'USER_NOT_FOUND', { userId });
    }
}
exports.UserNotFoundException = UserNotFoundException;
class EmployeeNotFoundException extends BusinessException {
    constructor(employeeId) {
        super(`Employee with ID ${employeeId} not found`, common_1.HttpStatus.NOT_FOUND, 'EMPLOYEE_NOT_FOUND', { employeeId });
    }
}
exports.EmployeeNotFoundException = EmployeeNotFoundException;
class DepartmentNotFoundException extends BusinessException {
    constructor(departmentId) {
        super(`Department with ID ${departmentId} not found`, common_1.HttpStatus.NOT_FOUND, 'DEPARTMENT_NOT_FOUND', { departmentId });
    }
}
exports.DepartmentNotFoundException = DepartmentNotFoundException;
class AttendanceNotFoundException extends BusinessException {
    constructor(attendanceId) {
        super(`Attendance record with ID ${attendanceId} not found`, common_1.HttpStatus.NOT_FOUND, 'ATTENDANCE_NOT_FOUND', { attendanceId });
    }
}
exports.AttendanceNotFoundException = AttendanceNotFoundException;
class DuplicateEmailException extends BusinessException {
    constructor(email, entityType = 'user') {
        super(`${entityType === 'user' ? 'User' : 'Employee'} with email ${email} already exists`, common_1.HttpStatus.CONFLICT, 'DUPLICATE_EMAIL', { email, entityType });
    }
}
exports.DuplicateEmailException = DuplicateEmailException;
class DuplicateDepartmentNameException extends BusinessException {
    constructor(name) {
        super(`Department with name '${name}' already exists`, common_1.HttpStatus.CONFLICT, 'DUPLICATE_DEPARTMENT_NAME', { name });
    }
}
exports.DuplicateDepartmentNameException = DuplicateDepartmentNameException;
class InvalidCredentialsException extends BusinessException {
    constructor() {
        super('Invalid email or password', common_1.HttpStatus.UNAUTHORIZED, 'INVALID_CREDENTIALS');
    }
}
exports.InvalidCredentialsException = InvalidCredentialsException;
class AccountInactiveException extends BusinessException {
    constructor(email) {
        super('Account is inactive', common_1.HttpStatus.FORBIDDEN, 'ACCOUNT_INACTIVE', { email });
    }
}
exports.AccountInactiveException = AccountInactiveException;
class DepartmentHasEmployeesException extends BusinessException {
    constructor(departmentId, employeeCount) {
        super(`Cannot delete department. It has ${employeeCount} active employee(s)`, common_1.HttpStatus.BAD_REQUEST, 'DEPARTMENT_HAS_EMPLOYEES', { departmentId, employeeCount });
    }
}
exports.DepartmentHasEmployeesException = DepartmentHasEmployeesException;
class AttendanceAlreadyExistsException extends BusinessException {
    constructor(employeeId, date) {
        super(`Attendance record already exists for employee ${employeeId} on ${date}`, common_1.HttpStatus.CONFLICT, 'ATTENDANCE_ALREADY_EXISTS', { employeeId, date });
    }
}
exports.AttendanceAlreadyExistsException = AttendanceAlreadyExistsException;
class ClockOutWithoutClockInException extends BusinessException {
    constructor(employeeId, date) {
        super(`Cannot clock out without clocking in first for employee ${employeeId} on ${date}`, common_1.HttpStatus.BAD_REQUEST, 'CLOCK_OUT_WITHOUT_CLOCK_IN', { employeeId, date });
    }
}
exports.ClockOutWithoutClockInException = ClockOutWithoutClockInException;
class AlreadyClockedInException extends BusinessException {
    constructor(employeeId, date) {
        super(`Employee ${employeeId} has already clocked in on ${date}`, common_1.HttpStatus.CONFLICT, 'ALREADY_CLOCKED_IN', { employeeId, date });
    }
}
exports.AlreadyClockedInException = AlreadyClockedInException;
class AlreadyClockedOutException extends BusinessException {
    constructor(employeeId, date) {
        super(`Employee ${employeeId} has already clocked out on ${date}`, common_1.HttpStatus.CONFLICT, 'ALREADY_CLOCKED_OUT', { employeeId, date });
    }
}
exports.AlreadyClockedOutException = AlreadyClockedOutException;
class InsufficientPermissionsException extends BusinessException {
    constructor(requiredRole, userRole) {
        super(`Insufficient permissions. Required: ${requiredRole}, Current: ${userRole}`, common_1.HttpStatus.FORBIDDEN, 'INSUFFICIENT_PERMISSIONS', { requiredRole, userRole });
    }
}
exports.InsufficientPermissionsException = InsufficientPermissionsException;
class DatabaseOperationFailedException extends BusinessException {
    constructor(operation, entity, details) {
        super(`Database ${operation} operation failed for ${entity}`, common_1.HttpStatus.INTERNAL_SERVER_ERROR, 'DATABASE_OPERATION_FAILED', { operation, entity, details });
    }
}
exports.DatabaseOperationFailedException = DatabaseOperationFailedException;
//# sourceMappingURL=business.exception.js.map