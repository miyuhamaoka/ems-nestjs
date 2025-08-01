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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AttendanceController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const attendance_service_1 = require("./attendance.service");
const create_attendance_dto_1 = require("./dto/create-attendance.dto");
const update_attendance_dto_1 = require("./dto/update-attendance.dto");
const clock_in_dto_1 = require("./dto/clock-in.dto");
const clock_out_dto_1 = require("./dto/clock-out.dto");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
let AttendanceController = class AttendanceController {
    constructor(attendanceService) {
        this.attendanceService = attendanceService;
    }
    create(createAttendanceDto) {
        return this.attendanceService.create(createAttendanceDto);
    }
    clockIn(clockInDto) {
        return this.attendanceService.clockIn(clockInDto);
    }
    clockOut(clockOutDto) {
        return this.attendanceService.clockOut(clockOutDto);
    }
    findAll(startDate, endDate) {
        if (startDate && endDate) {
            return this.attendanceService.findByDateRange(startDate, endDate);
        }
        return this.attendanceService.findAll();
    }
    findByEmployee(employeeId) {
        return this.attendanceService.findByEmployee(+employeeId);
    }
    findOne(id) {
        return this.attendanceService.findOne(+id);
    }
    update(id, updateAttendanceDto) {
        return this.attendanceService.update(+id, updateAttendanceDto);
    }
    remove(id) {
        return this.attendanceService.remove(+id);
    }
};
exports.AttendanceController = AttendanceController;
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: 'Create attendance record' }),
    (0, swagger_1.ApiBody)({ type: create_attendance_dto_1.CreateAttendanceDto }),
    (0, swagger_1.ApiResponse)({
        status: 201,
        description: 'Attendance record created successfully',
        example: {
            id: 1,
            employeeId: 1,
            date: '2023-01-15',
            clockIn: '09:00',
            clockOut: '17:00',
            status: 'present',
            hoursWorked: 8.0,
            notes: 'Regular work day',
            employee: {
                id: 1,
                firstName: 'John',
                lastName: 'Doe'
            }
        }
    }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Employee not found' }),
    (0, swagger_1.ApiResponse)({ status: 409, description: 'Attendance record already exists for this date' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_attendance_dto_1.CreateAttendanceDto]),
    __metadata("design:returntype", void 0)
], AttendanceController.prototype, "create", null);
__decorate([
    (0, common_1.Post)('clock-in'),
    (0, swagger_1.ApiOperation)({ summary: 'Clock in employee' }),
    (0, swagger_1.ApiBody)({ type: clock_in_dto_1.ClockInDto }),
    (0, swagger_1.ApiResponse)({
        status: 201,
        description: 'Employee clocked in successfully',
        example: {
            id: 1,
            employeeId: 1,
            date: '2023-01-15',
            clockIn: '09:00',
            status: 'present',
            notes: 'Started work'
        }
    }),
    (0, swagger_1.ApiResponse)({ status: 409, description: 'Employee has already clocked in today' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Employee not found' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [clock_in_dto_1.ClockInDto]),
    __metadata("design:returntype", void 0)
], AttendanceController.prototype, "clockIn", null);
__decorate([
    (0, common_1.Post)('clock-out'),
    (0, swagger_1.ApiOperation)({ summary: 'Clock out employee' }),
    (0, swagger_1.ApiBody)({ type: clock_out_dto_1.ClockOutDto }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Employee clocked out successfully',
        example: {
            id: 1,
            employeeId: 1,
            date: '2023-01-15',
            clockIn: '09:00',
            clockOut: '17:00',
            status: 'present',
            hoursWorked: 8.0,
            notes: 'Completed work day'
        }
    }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'No clock-in record found for today' }),
    (0, swagger_1.ApiResponse)({ status: 409, description: 'Employee has already clocked out today' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Employee must clock in before clocking out' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [clock_out_dto_1.ClockOutDto]),
    __metadata("design:returntype", void 0)
], AttendanceController.prototype, "clockOut", null);
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'Get all attendance records' }),
    (0, swagger_1.ApiQuery)({
        name: 'startDate',
        required: false,
        type: String,
        description: 'Start date for filtering (YYYY-MM-DD)',
        example: '2023-01-01'
    }),
    (0, swagger_1.ApiQuery)({
        name: 'endDate',
        required: false,
        type: String,
        description: 'End date for filtering (YYYY-MM-DD)',
        example: '2023-01-31'
    }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Attendance records retrieved successfully',
        example: [
            {
                id: 1,
                employeeId: 1,
                date: '2023-01-15',
                clockIn: '09:00',
                clockOut: '17:00',
                status: 'present',
                hoursWorked: 8.0,
                employee: {
                    id: 1,
                    firstName: 'John',
                    lastName: 'Doe'
                }
            }
        ]
    }),
    __param(0, (0, common_1.Query)('startDate')),
    __param(1, (0, common_1.Query)('endDate')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], AttendanceController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('employee/:employeeId'),
    (0, swagger_1.ApiOperation)({ summary: 'Get attendance records by employee' }),
    (0, swagger_1.ApiParam)({ name: 'employeeId', type: 'number', description: 'Employee ID' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Employee attendance records retrieved successfully',
        example: [
            {
                id: 1,
                employeeId: 1,
                date: '2023-01-15',
                clockIn: '09:00',
                clockOut: '17:00',
                status: 'present',
                hoursWorked: 8.0
            }
        ]
    }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Employee not found' }),
    __param(0, (0, common_1.Param)('employeeId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AttendanceController.prototype, "findByEmployee", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Get attendance record by ID' }),
    (0, swagger_1.ApiParam)({ name: 'id', type: 'number', description: 'Attendance record ID' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Attendance record retrieved successfully',
        example: {
            id: 1,
            employeeId: 1,
            date: '2023-01-15',
            clockIn: '09:00',
            clockOut: '17:00',
            status: 'present',
            hoursWorked: 8.0,
            notes: 'Regular work day',
            employee: {
                id: 1,
                firstName: 'John',
                lastName: 'Doe'
            }
        }
    }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Attendance record not found' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AttendanceController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Update attendance record' }),
    (0, swagger_1.ApiParam)({ name: 'id', type: 'number', description: 'Attendance record ID' }),
    (0, swagger_1.ApiBody)({ type: update_attendance_dto_1.UpdateAttendanceDto }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Attendance record updated successfully',
        example: {
            id: 1,
            employeeId: 1,
            date: '2023-01-15',
            clockIn: '09:00',
            clockOut: '17:30',
            status: 'present',
            hoursWorked: 8.5,
            notes: 'Updated work hours'
        }
    }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Attendance record not found' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_attendance_dto_1.UpdateAttendanceDto]),
    __metadata("design:returntype", void 0)
], AttendanceController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Delete attendance record' }),
    (0, swagger_1.ApiParam)({ name: 'id', type: 'number', description: 'Attendance record ID' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Attendance record deleted successfully' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Attendance record not found' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AttendanceController.prototype, "remove", null);
exports.AttendanceController = AttendanceController = __decorate([
    (0, swagger_1.ApiTags)('Attendance'),
    (0, common_1.Controller)('attendance'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    __metadata("design:paramtypes", [attendance_service_1.AttendanceService])
], AttendanceController);
//# sourceMappingURL=attendance.controller.js.map