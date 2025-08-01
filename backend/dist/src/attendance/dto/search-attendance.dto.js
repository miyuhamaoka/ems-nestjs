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
exports.SearchAttendanceDto = exports.SortOrder = exports.AttendanceSortField = void 0;
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
const swagger_1 = require("@nestjs/swagger");
const attendance_entity_1 = require("../entities/attendance.entity");
const sanitize_decorator_1 = require("../../common/decorators/sanitize.decorator");
var AttendanceSortField;
(function (AttendanceSortField) {
    AttendanceSortField["DATE"] = "date";
    AttendanceSortField["CLOCK_IN"] = "clockIn";
    AttendanceSortField["CLOCK_OUT"] = "clockOut";
    AttendanceSortField["HOURS_WORKED"] = "hoursWorked";
    AttendanceSortField["STATUS"] = "status";
    AttendanceSortField["CREATED_AT"] = "createdAt";
})(AttendanceSortField || (exports.AttendanceSortField = AttendanceSortField = {}));
var SortOrder;
(function (SortOrder) {
    SortOrder["ASC"] = "ASC";
    SortOrder["DESC"] = "DESC";
})(SortOrder || (exports.SortOrder = SortOrder = {}));
class SearchAttendanceDto {
    constructor() {
        this.page = 1;
        this.limit = 10;
        this.sortBy = AttendanceSortField.DATE;
        this.sortOrder = SortOrder.DESC;
    }
}
exports.SearchAttendanceDto = SearchAttendanceDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Filter by employee ID',
        example: 1,
        minimum: 1
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsNumber)({}, { message: 'Employee ID must be a number' }),
    (0, class_validator_1.IsPositive)({ message: 'Employee ID must be a positive number' }),
    __metadata("design:type", Number)
], SearchAttendanceDto.prototype, "employeeId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Filter by start date (YYYY-MM-DD)',
        example: '2023-12-01'
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)({}, { message: 'Start date must be a valid date in YYYY-MM-DD format' }),
    (0, sanitize_decorator_1.SanitizeText)(),
    __metadata("design:type", String)
], SearchAttendanceDto.prototype, "startDate", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Filter by end date (YYYY-MM-DD)',
        example: '2023-12-31'
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)({}, { message: 'End date must be a valid date in YYYY-MM-DD format' }),
    (0, sanitize_decorator_1.SanitizeText)(),
    __metadata("design:type", String)
], SearchAttendanceDto.prototype, "endDate", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Filter by attendance status',
        enum: attendance_entity_1.AttendanceStatus,
        example: attendance_entity_1.AttendanceStatus.PRESENT
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(attendance_entity_1.AttendanceStatus, { message: 'Invalid attendance status' }),
    __metadata("design:type", String)
], SearchAttendanceDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Page number for pagination',
        example: 1,
        minimum: 1,
        default: 1
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsNumber)({}, { message: 'Page must be a number' }),
    (0, class_validator_1.Min)(1, { message: 'Page must be at least 1' }),
    __metadata("design:type", Number)
], SearchAttendanceDto.prototype, "page", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Number of items per page (max 100)',
        example: 10,
        minimum: 1,
        maximum: 100,
        default: 10
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsNumber)({}, { message: 'Limit must be a number' }),
    (0, class_validator_1.Min)(1, { message: 'Limit must be at least 1' }),
    (0, class_validator_1.Max)(100, { message: 'Limit cannot exceed 100' }),
    __metadata("design:type", Number)
], SearchAttendanceDto.prototype, "limit", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Field to sort by',
        enum: AttendanceSortField,
        example: AttendanceSortField.DATE,
        default: AttendanceSortField.DATE
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(AttendanceSortField, { message: 'Invalid sort field' }),
    __metadata("design:type", String)
], SearchAttendanceDto.prototype, "sortBy", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Sort order (ascending or descending)',
        enum: SortOrder,
        example: SortOrder.DESC,
        default: SortOrder.DESC
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(SortOrder, { message: 'Sort order must be ASC or DESC' }),
    __metadata("design:type", String)
], SearchAttendanceDto.prototype, "sortOrder", void 0);
//# sourceMappingURL=search-attendance.dto.js.map