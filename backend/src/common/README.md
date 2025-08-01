# Enhanced Error Handling System

This document describes the enhanced error handling and validation system implemented for the Employee Management System (EMS) NestJS backend.

## Overview

The enhanced error handling system provides:

1. **Custom Business Exceptions** - Specific exception classes for different business scenarios
2. **Global Exception Filter** - Centralized error handling and formatting
3. **Unified Response Format** - Consistent API response structure
4. **Enhanced Validation** - Detailed validation error messages
5. **Response Interceptor** - Automatic wrapping of successful responses

## Architecture

```
┌─────────────────────┐    ┌─────────────────────┐    ┌─────────────────────┐
│   Controller        │    │   Service Layer     │    │   Database Layer    │
│                     │    │                     │    │                     │
│ - Receives Request  │───▶│ - Business Logic    │───▶│ - Data Operations   │
│ - Returns Response  │◄───│ - Throws Custom     │◄───│ - Database Errors   │
│                     │    │   Exceptions        │    │                     │
└─────────────────────┘    └─────────────────────┘    └─────────────────────┘
           │                                                        │
           ▼                                                        ▼
┌─────────────────────┐                                ┌─────────────────────┐
│ Response Interceptor│                                │ Global Exception    │
│                     │                                │ Filter              │
│ - Wraps Success     │                                │                     │
│   Responses         │                                │ - Catches All       │
│                     │                                │   Exceptions        │
└─────────────────────┘                                │ - Formats Errors    │
                                                       │ - Logs Errors       │
                                                       └─────────────────────┘
```

## Response Formats

### Success Response Format

All successful API responses follow this structure:

```json
{
  "success": true,
  "data": {
    // Actual response data
  },
  "meta": {
    // Optional pagination metadata
    "total": 100,
    "page": 1,
    "limit": 10,
    "totalPages": 10,
    "hasNextPage": true,
    "hasPreviousPage": false
  }
}
```

### Error Response Format

All error responses follow this structure:

```json
{
  "success": false,
  "error": {
    "statusCode": 400,
    "errorCode": "VALIDATION_ERROR",
    "message": "Validation failed",
    "timestamp": "2023-01-01T00:00:00.000Z",
    "path": "/api/endpoint",
    "details": {
      // Optional error-specific details
    }
  }
}
```

## Custom Business Exceptions

### Base Exception

```typescript
class BusinessException extends HttpException {
  constructor(
    message: string,
    statusCode: HttpStatus,
    errorCode: string,
    details?: any
  )
}
```

### Available Exceptions

| Exception | Status Code | Error Code | Description |
|-----------|-------------|------------|-------------|
| `UserNotFoundException` | 404 | `USER_NOT_FOUND` | User with specified ID not found |
| `EmployeeNotFoundException` | 404 | `EMPLOYEE_NOT_FOUND` | Employee with specified ID not found |
| `DepartmentNotFoundException` | 404 | `DEPARTMENT_NOT_FOUND` | Department with specified ID not found |
| `AttendanceNotFoundException` | 404 | `ATTENDANCE_NOT_FOUND` | Attendance record not found |
| `DuplicateEmailException` | 409 | `DUPLICATE_EMAIL` | Email address already exists |
| `DuplicateDepartmentNameException` | 409 | `DUPLICATE_DEPARTMENT_NAME` | Department name already exists |
| `InvalidCredentialsException` | 401 | `INVALID_CREDENTIALS` | Invalid login credentials |
| `AccountInactiveException` | 403 | `ACCOUNT_INACTIVE` | User account is inactive |
| `DepartmentHasEmployeesException` | 400 | `DEPARTMENT_HAS_EMPLOYEES` | Cannot delete department with employees |
| `AttendanceAlreadyExistsException` | 409 | `ATTENDANCE_ALREADY_EXISTS` | Attendance record already exists |
| `AlreadyClockedInException` | 409 | `ALREADY_CLOCKED_IN` | Employee already clocked in |
| `AlreadyClockedOutException` | 409 | `ALREADY_CLOCKED_OUT` | Employee already clocked out |
| `ClockOutWithoutClockInException` | 400 | `CLOCK_OUT_WITHOUT_CLOCK_IN` | Cannot clock out without clocking in |
| `InsufficientPermissionsException` | 403 | `INSUFFICIENT_PERMISSIONS` | User lacks required permissions |
| `DatabaseOperationFailedException` | 500 | `DATABASE_OPERATION_FAILED` | Database operation failed |

### Usage Example

```typescript
// In a service method
async findById(id: number): Promise<User> {
  const user = await this.userRepository.findOne({ where: { id } });
  
  if (!user) {
    throw new UserNotFoundException(id);
  }
  
  return user;
}
```

## Global Exception Filter

The `GlobalExceptionFilter` handles all exceptions and provides:

1. **Consistent Error Format** - All errors follow the same structure
2. **Database Error Handling** - Converts TypeORM errors to user-friendly messages
3. **Validation Error Handling** - Formats class-validator errors
4. **Logging** - Logs errors with appropriate severity levels
5. **Environment-Aware Details** - Shows detailed error info in development only

### Database Error Mapping

| Database Error | Error Code | User Message |
|----------------|------------|--------------|
| Unique constraint violation | `DUPLICATE_EMAIL` / `DUPLICATE_ENTRY` | Email/entry already exists |
| Foreign key violation | `FOREIGN_KEY_VIOLATION` | Referenced record does not exist |
| Not null violation | `REQUIRED_FIELD_MISSING` | Required field is missing |
| Data too long | `DATA_TOO_LONG` | Data exceeds maximum length |

## Enhanced Validation

The `EnhancedValidationPipe` provides:

1. **Detailed Field Errors** - Shows which fields failed validation
2. **Nested Validation** - Handles nested object validation
3. **Structured Error Response** - Consistent validation error format

### Validation Error Example

```json
{
  "success": false,
  "error": {
    "statusCode": 400,
    "errorCode": "VALIDATION_ERROR",
    "message": "Validation failed",
    "timestamp": "2023-01-01T00:00:00.000Z",
    "path": "/employees",
    "details": {
      "fields": {
        "email": ["must be an email"],
        "firstName": ["should not be empty"],
        "departmentId": ["must be a number"]
      },
      "totalErrors": 3
    }
  }
}
```

## Response Interceptor

The `ResponseInterceptor` automatically wraps all successful responses in the standard format:

```typescript
// Controller returns: { id: 1, name: "John" }
// Client receives:
{
  "success": true,
  "data": { "id": 1, "name": "John" }
}
```

## Health Check Endpoints

### Basic Health Check
- **Endpoint**: `GET /health`
- **Description**: Basic service health check
- **Response**: Service status, uptime, and version

### Database Health Check
- **Endpoint**: `GET /health/db`
- **Description**: Database connectivity check
- **Response**: Database connection status

## Error Logging

The system logs errors with different severity levels:

- **Error (500+)**: Server errors with full stack traces
- **Warning (400-499)**: Client errors with request context
- **Info (Other)**: General request errors

### Log Format

```json
{
  "level": "error",
  "message": "Server Error: Database connection failed",
  "context": {
    "method": "POST",
    "url": "/employees",
    "ip": "127.0.0.1",
    "userAgent": "Mozilla/5.0...",
    "statusCode": 500,
    "errorCode": "DATABASE_CONNECTION_FAILED",
    "timestamp": "2023-01-01T00:00:00.000Z"
  }
}
```

## Testing Error Handling

Use the provided test script to verify error handling:

```bash
node test-error-handling.js
```

This script tests:
- Health check endpoints
- Authentication errors
- Validation errors
- 404 errors
- Response format consistency

## Best Practices

1. **Use Specific Exceptions** - Always use the most specific exception class
2. **Provide Context** - Include relevant details in exception constructors
3. **Log Appropriately** - Let the global filter handle logging
4. **Test Error Scenarios** - Write tests for both success and error cases
5. **Document Error Codes** - Keep error code documentation up to date

## Integration with Frontend

The consistent error format makes frontend error handling straightforward:

```javascript
// Frontend error handling
try {
  const response = await api.post('/employees', employeeData);
  // Handle success: response.data.data contains the employee
} catch (error) {
  if (error.response?.data?.success === false) {
    const { errorCode, message, details } = error.response.data.error;
    
    switch (errorCode) {
      case 'DUPLICATE_EMAIL':
        showError('Email already exists');
        break;
      case 'VALIDATION_ERROR':
        showValidationErrors(details.fields);
        break;
      default:
        showError(message);
    }
  }
}
```

## Requirements Satisfied

This implementation satisfies the following requirements:

- **要件 5.2**: Enhanced input validation and error handling
- **要件 6.3**: Structured error response format
- **要件 6.4**: Comprehensive error logging and monitoring

The system provides robust error handling that improves both developer experience and user experience while maintaining security and debuggability.