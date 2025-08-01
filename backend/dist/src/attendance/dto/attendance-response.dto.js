"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AttendanceStatsResponseDto = exports.AttendanceStatsDto = exports.CreateAttendanceResponseDto = exports.ClockOutResponseDto = exports.ClockInResponseDto = exports.AttendanceResponseDto = exports.EmployeeAttendanceSummaryDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const attendance_entity_1 = require("../entities/attendance.entity");
class EmployeeAttendanceSummaryDto {
}
exports.EmployeeAttendanceSummaryDto = EmployeeAttendanceSummaryDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 1,
        description: 'Employee ID'
    }),
    __metadata("design:type", Number)
], EmployeeAttendanceSummaryDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 'John',
        description: 'Employee first name'
    }),
    __metadata("design:type", String)
], EmployeeAttendanceSummaryDto.prototype, "firstName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 'Doe',
        description: 'Employee last name'
    }),
    __metadata("design:type", String)
], EmployeeAttendanceSummaryDto.prototype, "lastName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 'john.doe@company.com',
        description: 'Employee email'
    }),
    __metadata("design:type", String)
], EmployeeAttendanceSummaryDto.prototype, "email", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 'Software Engineer',
        description: 'Employee position'
    }),
    __metadata("design:type", String)
], EmployeeAttendanceSummaryDto.prototype, "position", void 0);
class AttendanceResponseDto {
}
exports.AttendanceResponseDto = AttendanceResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 1,
        description: 'Attendance record ID'
    }),
    __metadata("design:type", Number)
], AttendanceResponseDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        type: EmployeeAttendanceSummaryDto,
        description: 'Employee information'
    }),
    __metadata("design:type", EmployeeAttendanceSummaryDto)
], AttendanceResponseDto.prototype, "employee", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: '2023-12-01',
        description: 'Attendance date'
    }),
    __metadata("design:type", String)
], AttendanceResponseDto.prototype, "date", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        example: '09:00',
        description: 'Clock in time'
    }),
    __metadata("design:type", String)
], AttendanceResponseDto.prototype, "clockIn", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        example: '17:00',
        description: 'Clock out time'
    }),
    __metadata("design:type", String)
], AttendanceResponseDto.prototype, "clockOut", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        enum: attendance_entity_1.AttendanceStatus,
        example: attendance_entity_1.AttendanceStatus.PRESENT,
        description: 'Attendance status'
    }),
    __metadata("design:type", String)
], AttendanceResponseDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        example: 8.0,
        description: 'Hours worked (calculated automatically)'
    }),
    __metadata("design:type", Number)
], AttendanceResponseDto.prototype, "hoursWorked", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        example: 'Late due to traffic',
        description: 'Additional notes'
    }),
    __metadata("design:type", String)
], AttendanceResponseDto.prototype, "notes", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: '2023-01-01T00:00:00.000Z',
        description: 'Record creation timestamp'
    }),
    __metadata("design:type", Date)
], AttendanceResponseDto.prototype, "createdAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: '2023-01-01T00:00:00.000Z',
        description: 'Record last update timestamp'
    }),
    __metadata("design:type", Date)
], AttendanceResponseDto.prototype, "updatedAt", void 0);
class ClockInResponseDto {
}
exports.ClockInResponseDto = ClockInResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 'Clock in successful',
        description: 'Success message'
    }),
    __metadata("design:type", String)
], ClockInResponseDto.prototype, "message", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        type: AttendanceResponseDto,
        description: 'Attendance record data'
    }),
    __metadata("design:type", AttendanceResponseDto)
], ClockInResponseDto.prototype, "data", void 0);
class ClockOutResponseDto {
}
exports.ClockOutResponseDto = ClockOutResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 'Clock out successful',
        description: 'Success message'
    }),
    __metadata("design:type", String)
], ClockOutResponseDto.prototype, "message", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        type: AttendanceResponseDto,
        description: 'Updated attendance record data'
    }),
    __metadata("design:type", AttendanceResponseDto)
], ClockOutResponseDto.prototype, "data", void 0);
class CreateAttendanceResponseDto {
}
exports.CreateAttendanceResponseDto = CreateAttendanceResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 'Attendance record created successfully',
        description: 'Success message'
    }),
    __metadata("design:type", String)
], CreateAttendanceResponseDto.prototype, "message", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        type: AttendanceResponseDto,
        description: 'Created attendance record data'
    }),
    __metadata("design:type", AttendanceResponseDto)
], CreateAttendanceResponseDto.prototype, "data", void 0);
class AttendanceStatsDto {
}
exports.AttendanceStatsDto = AttendanceStatsDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 22,
        description: 'Total working days in period'
    }),
    __metadata("design:type", Number)
], AttendanceStatsDto.prototype, "totalWorkingDays", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 20,
        description: 'Days present'
    }),
    __metadata("design:type", Number)
], AttendanceStatsDto.prototype, "daysPresent", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 2,
        description: 'Days absent'
    }),
    __metadata("design:type", Number)
], AttendanceStatsDto.prototype, "daysAbsent", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 3,
        description: 'Days late'
    }),
    __metadata("design:type", Number)
], AttendanceStatsDto.prototype, "daysLate", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 1,
        description: 'Half days'
    }),
    __metadata("design:type", Number)
], AttendanceStatsDto.prototype, "halfDays", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 160.5,
        description: 'Total hours worked'
    }),
    __metadata("design:type", Number)
], AttendanceStatsDto.prototype, "totalHoursWorked", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 8.03,
        description: 'Average hours per day'
    }),
    __metadata("design:type", Number)
], AttendanceStatsDto.prototype, "averageHoursPerDay", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 90.91,
        description: 'Attendance rate percentage'
    }),
    __metadata("design:type", Number)
], AttendanceStatsDto.prototype, "attendanceRate", void 0);
class AttendanceStatsResponseDto {
}
exports.AttendanceStatsResponseDto = AttendanceStatsResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 'Attendance statistics retrieved successfully',
        description: 'Success message'
    }),
    __metadata("design:type", String)
], AttendanceStatsResponseDto.prototype, "message", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        type: AttendanceStatsDto,
        description: 'Attendance statistics data'
    }),
    __metadata("design:type", AttendanceStatsDto)
], AttendanceStatsResponseDto.prototype, "data", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: '2023-12-01',
        description: 'Start date of the period'
    }),
    __metadata("design:type", String)
], AttendanceStatsResponseDto.prototype, "startDate", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: '2023-12-31',
        description: 'End date of the period'
    }),
    __metadata("design:type", String)
], AttendanceStatsResponseDto.prototype, "endDate", void 0);
//# sourceMappingURL=attendance-response.dto.js.map