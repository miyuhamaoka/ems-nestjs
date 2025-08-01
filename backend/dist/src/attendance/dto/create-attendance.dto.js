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
exports.CreateAttendanceDto = void 0;
const class_validator_1 = require("class-validator");
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
const attendance_entity_1 = require("../entities/attendance.entity");
const sanitize_decorator_1 = require("../../common/decorators/sanitize.decorator");
class CreateAttendanceDto {
    constructor() {
        this.status = attendance_entity_1.AttendanceStatus.PRESENT;
    }
}
exports.CreateAttendanceDto = CreateAttendanceDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 1,
        description: 'Employee ID',
        minimum: 1
    }),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsNumber)({}, { message: 'Employee ID must be a number' }),
    (0, class_validator_1.IsNotEmpty)({ message: 'Employee ID is required' }),
    (0, class_validator_1.IsPositive)({ message: 'Employee ID must be a positive number' }),
    __metadata("design:type", Number)
], CreateAttendanceDto.prototype, "employeeId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: '2023-12-01',
        description: 'Attendance date (YYYY-MM-DD format)'
    }),
    (0, class_validator_1.IsDateString)({}, { message: 'Date must be a valid date in YYYY-MM-DD format' }),
    (0, class_validator_1.IsNotEmpty)({ message: 'Date is required' }),
    (0, sanitize_decorator_1.SanitizeText)(),
    __metadata("design:type", String)
], CreateAttendanceDto.prototype, "date", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        example: '09:00',
        description: 'Clock in time (HH:MM format)'
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'Clock in time must be a string' }),
    (0, class_validator_1.Matches)(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, {
        message: 'Clock in time must be in HH:MM format (24-hour)'
    }),
    (0, sanitize_decorator_1.SanitizeText)(),
    __metadata("design:type", String)
], CreateAttendanceDto.prototype, "clockIn", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        example: '17:00',
        description: 'Clock out time (HH:MM format)'
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'Clock out time must be a string' }),
    (0, class_validator_1.Matches)(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, {
        message: 'Clock out time must be in HH:MM format (24-hour)'
    }),
    (0, sanitize_decorator_1.SanitizeText)(),
    __metadata("design:type", String)
], CreateAttendanceDto.prototype, "clockOut", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        enum: attendance_entity_1.AttendanceStatus,
        example: attendance_entity_1.AttendanceStatus.PRESENT,
        description: 'Attendance status',
        default: attendance_entity_1.AttendanceStatus.PRESENT
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(attendance_entity_1.AttendanceStatus, { message: 'Invalid attendance status' }),
    __metadata("design:type", String)
], CreateAttendanceDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        example: 'Late due to traffic',
        description: 'Additional notes (optional)',
        maxLength: 500
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'Notes must be a string' }),
    (0, class_validator_1.MaxLength)(500, { message: 'Notes must not exceed 500 characters' }),
    (0, sanitize_decorator_1.SanitizeText)(),
    __metadata("design:type", String)
], CreateAttendanceDto.prototype, "notes", void 0);
//# sourceMappingURL=create-attendance.dto.js.map