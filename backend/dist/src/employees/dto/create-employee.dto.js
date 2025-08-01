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
exports.CreateEmployeeDto = void 0;
const class_validator_1 = require("class-validator");
const swagger_1 = require("@nestjs/swagger");
const class_transformer_1 = require("class-transformer");
const sanitize_decorator_1 = require("../../common/decorators/sanitize.decorator");
class CreateEmployeeDto {
}
exports.CreateEmployeeDto = CreateEmployeeDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 'John',
        description: 'Employee first name',
        minLength: 1,
        maxLength: 50
    }),
    (0, class_validator_1.IsString)({ message: 'First name must be a string' }),
    (0, class_validator_1.IsNotEmpty)({ message: 'First name is required' }),
    (0, class_validator_1.MinLength)(1, { message: 'First name cannot be empty' }),
    (0, class_validator_1.MaxLength)(50, { message: 'First name must not exceed 50 characters' }),
    (0, class_validator_1.Matches)(/^[a-zA-Z\s\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]+$/, {
        message: 'First name must contain only letters and spaces'
    }),
    (0, sanitize_decorator_1.SanitizeText)(),
    __metadata("design:type", String)
], CreateEmployeeDto.prototype, "firstName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 'Doe',
        description: 'Employee last name',
        minLength: 1,
        maxLength: 50
    }),
    (0, class_validator_1.IsString)({ message: 'Last name must be a string' }),
    (0, class_validator_1.IsNotEmpty)({ message: 'Last name is required' }),
    (0, class_validator_1.MinLength)(1, { message: 'Last name cannot be empty' }),
    (0, class_validator_1.MaxLength)(50, { message: 'Last name must not exceed 50 characters' }),
    (0, class_validator_1.Matches)(/^[a-zA-Z\s\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]+$/, {
        message: 'Last name must contain only letters and spaces'
    }),
    (0, sanitize_decorator_1.SanitizeText)(),
    __metadata("design:type", String)
], CreateEmployeeDto.prototype, "lastName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 'john.doe@company.com',
        description: 'Employee email address (must be unique)'
    }),
    (0, class_validator_1.IsEmail)({}, { message: 'Please provide a valid email address' }),
    (0, class_validator_1.IsNotEmpty)({ message: 'Email is required' }),
    (0, class_validator_1.MaxLength)(255, { message: 'Email must not exceed 255 characters' }),
    (0, sanitize_decorator_1.SanitizeEmail)(),
    __metadata("design:type", String)
], CreateEmployeeDto.prototype, "email", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        example: '+81-90-1234-5678',
        description: 'Employee phone number (optional)',
        maxLength: 20
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'Phone must be a string' }),
    (0, class_validator_1.MaxLength)(20, { message: 'Phone number must not exceed 20 characters' }),
    (0, class_validator_1.Matches)(/^[\+]?[0-9\-\(\)\s]+$/, {
        message: 'Phone number must contain only numbers, spaces, hyphens, parentheses, and plus sign'
    }),
    (0, sanitize_decorator_1.SanitizePhone)(),
    __metadata("design:type", String)
], CreateEmployeeDto.prototype, "phone", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 'Software Engineer',
        description: 'Employee position/job title',
        minLength: 1,
        maxLength: 100
    }),
    (0, class_validator_1.IsString)({ message: 'Position must be a string' }),
    (0, class_validator_1.IsNotEmpty)({ message: 'Position is required' }),
    (0, class_validator_1.MinLength)(1, { message: 'Position cannot be empty' }),
    (0, class_validator_1.MaxLength)(100, { message: 'Position must not exceed 100 characters' }),
    (0, sanitize_decorator_1.SanitizeText)(),
    __metadata("design:type", String)
], CreateEmployeeDto.prototype, "position", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: '2023-01-15',
        description: 'Employee hire date (YYYY-MM-DD format)'
    }),
    (0, class_validator_1.IsDateString)({}, { message: 'Hire date must be a valid date in YYYY-MM-DD format' }),
    (0, class_validator_1.IsNotEmpty)({ message: 'Hire date is required' }),
    (0, sanitize_decorator_1.SanitizeText)(),
    __metadata("design:type", String)
], CreateEmployeeDto.prototype, "hireDate", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        example: 75000,
        description: 'Employee salary (optional, must be positive)',
        minimum: 0,
        maximum: 10000000
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsNumber)({}, { message: 'Salary must be a number' }),
    (0, class_validator_1.IsPositive)({ message: 'Salary must be a positive number' }),
    (0, class_validator_1.Min)(0, { message: 'Salary cannot be negative' }),
    (0, class_validator_1.Max)(10000000, { message: 'Salary cannot exceed 10,000,000' }),
    __metadata("design:type", Number)
], CreateEmployeeDto.prototype, "salary", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        example: 1,
        description: 'Department ID (optional, must be a valid department)',
        minimum: 1
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsNumber)({}, { message: 'Department ID must be a number' }),
    (0, class_validator_1.IsPositive)({ message: 'Department ID must be a positive number' }),
    __metadata("design:type", Number)
], CreateEmployeeDto.prototype, "departmentId", void 0);
//# sourceMappingURL=create-employee.dto.js.map