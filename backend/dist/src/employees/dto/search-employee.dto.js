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
exports.SearchEmployeeDto = exports.EmployeeSortField = exports.SortOrder = void 0;
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
const swagger_1 = require("@nestjs/swagger");
const sanitize_decorator_1 = require("../../common/decorators/sanitize.decorator");
var SortOrder;
(function (SortOrder) {
    SortOrder["ASC"] = "ASC";
    SortOrder["DESC"] = "DESC";
})(SortOrder || (exports.SortOrder = SortOrder = {}));
var EmployeeSortField;
(function (EmployeeSortField) {
    EmployeeSortField["FIRST_NAME"] = "firstName";
    EmployeeSortField["LAST_NAME"] = "lastName";
    EmployeeSortField["EMAIL"] = "email";
    EmployeeSortField["POSITION"] = "position";
    EmployeeSortField["HIRE_DATE"] = "hireDate";
    EmployeeSortField["SALARY"] = "salary";
    EmployeeSortField["CREATED_AT"] = "createdAt";
    EmployeeSortField["UPDATED_AT"] = "updatedAt";
})(EmployeeSortField || (exports.EmployeeSortField = EmployeeSortField = {}));
class SearchEmployeeDto {
    constructor() {
        this.isActive = true;
        this.page = 1;
        this.limit = 10;
        this.sortBy = EmployeeSortField.FIRST_NAME;
        this.sortOrder = SortOrder.ASC;
    }
}
exports.SearchEmployeeDto = SearchEmployeeDto;
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Search term for name or email (case-insensitive)',
        example: 'john',
        maxLength: 100
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'Search term must be a string' }),
    (0, class_validator_1.MaxLength)(100, { message: 'Search term must not exceed 100 characters' }),
    (0, sanitize_decorator_1.SanitizeSql)(),
    (0, sanitize_decorator_1.SanitizeText)(),
    __metadata("design:type", String)
], SearchEmployeeDto.prototype, "search", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Filter by department ID',
        example: 1,
        minimum: 1
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsNumber)({}, { message: 'Department ID must be a number' }),
    (0, class_validator_1.IsPositive)({ message: 'Department ID must be a positive number' }),
    __metadata("design:type", Number)
], SearchEmployeeDto.prototype, "departmentId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Filter by position (case-insensitive)',
        example: 'Software Engineer',
        maxLength: 100
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'Position must be a string' }),
    (0, class_validator_1.MaxLength)(100, { message: 'Position must not exceed 100 characters' }),
    (0, sanitize_decorator_1.SanitizeText)(),
    __metadata("design:type", String)
], SearchEmployeeDto.prototype, "position", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Filter by active status',
        example: true,
        default: true
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Boolean),
    (0, class_validator_1.IsBoolean)({ message: 'isActive must be a boolean value' }),
    __metadata("design:type", Boolean)
], SearchEmployeeDto.prototype, "isActive", void 0);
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
], SearchEmployeeDto.prototype, "page", void 0);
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
], SearchEmployeeDto.prototype, "limit", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Field to sort by',
        enum: EmployeeSortField,
        example: EmployeeSortField.FIRST_NAME,
        default: EmployeeSortField.FIRST_NAME
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(EmployeeSortField, { message: 'Invalid sort field' }),
    __metadata("design:type", String)
], SearchEmployeeDto.prototype, "sortBy", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Sort order (ascending or descending)',
        enum: SortOrder,
        example: SortOrder.ASC,
        default: SortOrder.ASC
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(SortOrder, { message: 'Sort order must be ASC or DESC' }),
    __metadata("design:type", String)
], SearchEmployeeDto.prototype, "sortOrder", void 0);
//# sourceMappingURL=search-employee.dto.js.map