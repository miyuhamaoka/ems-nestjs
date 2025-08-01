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
exports.DeleteEmployeeResponseDto = exports.UpdateEmployeeResponseDto = exports.CreateEmployeeResponseDto = exports.EmployeeResponseDto = exports.DepartmentSummaryDto = void 0;
const swagger_1 = require("@nestjs/swagger");
class DepartmentSummaryDto {
}
exports.DepartmentSummaryDto = DepartmentSummaryDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 1,
        description: 'Department ID'
    }),
    __metadata("design:type", Number)
], DepartmentSummaryDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 'Engineering',
        description: 'Department name'
    }),
    __metadata("design:type", String)
], DepartmentSummaryDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 'Software development department',
        description: 'Department description'
    }),
    __metadata("design:type", String)
], DepartmentSummaryDto.prototype, "description", void 0);
class EmployeeResponseDto {
}
exports.EmployeeResponseDto = EmployeeResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 1,
        description: 'Employee ID'
    }),
    __metadata("design:type", Number)
], EmployeeResponseDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 'John',
        description: 'Employee first name'
    }),
    __metadata("design:type", String)
], EmployeeResponseDto.prototype, "firstName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 'Doe',
        description: 'Employee last name'
    }),
    __metadata("design:type", String)
], EmployeeResponseDto.prototype, "lastName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 'john.doe@company.com',
        description: 'Employee email address'
    }),
    __metadata("design:type", String)
], EmployeeResponseDto.prototype, "email", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        example: '+81-90-1234-5678',
        description: 'Employee phone number'
    }),
    __metadata("design:type", String)
], EmployeeResponseDto.prototype, "phone", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 'Software Engineer',
        description: 'Employee position'
    }),
    __metadata("design:type", String)
], EmployeeResponseDto.prototype, "position", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: '2023-01-15',
        description: 'Employee hire date'
    }),
    __metadata("design:type", String)
], EmployeeResponseDto.prototype, "hireDate", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        example: 75000,
        description: 'Employee salary'
    }),
    __metadata("design:type", Number)
], EmployeeResponseDto.prototype, "salary", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: true,
        description: 'Whether the employee is active'
    }),
    __metadata("design:type", Boolean)
], EmployeeResponseDto.prototype, "isActive", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        type: DepartmentSummaryDto,
        description: 'Employee department information'
    }),
    __metadata("design:type", DepartmentSummaryDto)
], EmployeeResponseDto.prototype, "department", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: '2023-01-01T00:00:00.000Z',
        description: 'Employee creation timestamp'
    }),
    __metadata("design:type", Date)
], EmployeeResponseDto.prototype, "createdAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: '2023-01-01T00:00:00.000Z',
        description: 'Employee last update timestamp'
    }),
    __metadata("design:type", Date)
], EmployeeResponseDto.prototype, "updatedAt", void 0);
class CreateEmployeeResponseDto {
}
exports.CreateEmployeeResponseDto = CreateEmployeeResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 'Employee created successfully',
        description: 'Success message'
    }),
    __metadata("design:type", String)
], CreateEmployeeResponseDto.prototype, "message", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        type: EmployeeResponseDto,
        description: 'Created employee data'
    }),
    __metadata("design:type", EmployeeResponseDto)
], CreateEmployeeResponseDto.prototype, "data", void 0);
class UpdateEmployeeResponseDto {
}
exports.UpdateEmployeeResponseDto = UpdateEmployeeResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 'Employee updated successfully',
        description: 'Success message'
    }),
    __metadata("design:type", String)
], UpdateEmployeeResponseDto.prototype, "message", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        type: EmployeeResponseDto,
        description: 'Updated employee data'
    }),
    __metadata("design:type", EmployeeResponseDto)
], UpdateEmployeeResponseDto.prototype, "data", void 0);
class DeleteEmployeeResponseDto {
}
exports.DeleteEmployeeResponseDto = DeleteEmployeeResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 'Employee deleted successfully',
        description: 'Success message'
    }),
    __metadata("design:type", String)
], DeleteEmployeeResponseDto.prototype, "message", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 1,
        description: 'Deleted employee ID'
    }),
    __metadata("design:type", Number)
], DeleteEmployeeResponseDto.prototype, "employeeId", void 0);
//# sourceMappingURL=employee-response.dto.js.map