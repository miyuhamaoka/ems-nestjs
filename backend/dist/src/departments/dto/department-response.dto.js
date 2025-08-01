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
exports.DepartmentListResponseDto = exports.DeleteDepartmentResponseDto = exports.UpdateDepartmentResponseDto = exports.CreateDepartmentResponseDto = exports.DepartmentResponseDto = exports.EmployeeSummaryDto = void 0;
const swagger_1 = require("@nestjs/swagger");
class EmployeeSummaryDto {
}
exports.EmployeeSummaryDto = EmployeeSummaryDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 1,
        description: 'Employee ID'
    }),
    __metadata("design:type", Number)
], EmployeeSummaryDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 'John',
        description: 'Employee first name'
    }),
    __metadata("design:type", String)
], EmployeeSummaryDto.prototype, "firstName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 'Doe',
        description: 'Employee last name'
    }),
    __metadata("design:type", String)
], EmployeeSummaryDto.prototype, "lastName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 'john.doe@company.com',
        description: 'Employee email'
    }),
    __metadata("design:type", String)
], EmployeeSummaryDto.prototype, "email", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 'Software Engineer',
        description: 'Employee position'
    }),
    __metadata("design:type", String)
], EmployeeSummaryDto.prototype, "position", void 0);
class DepartmentResponseDto {
}
exports.DepartmentResponseDto = DepartmentResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 1,
        description: 'Department ID'
    }),
    __metadata("design:type", Number)
], DepartmentResponseDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 'Engineering',
        description: 'Department name'
    }),
    __metadata("design:type", String)
], DepartmentResponseDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        example: 'Software development and engineering department',
        description: 'Department description'
    }),
    __metadata("design:type", String)
], DepartmentResponseDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: true,
        description: 'Whether the department is active'
    }),
    __metadata("design:type", Boolean)
], DepartmentResponseDto.prototype, "isActive", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 5,
        description: 'Number of employees in the department'
    }),
    __metadata("design:type", Number)
], DepartmentResponseDto.prototype, "employeeCount", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        type: [EmployeeSummaryDto],
        description: 'List of employees in the department'
    }),
    __metadata("design:type", Array)
], DepartmentResponseDto.prototype, "employees", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: '2023-01-01T00:00:00.000Z',
        description: 'Department creation timestamp'
    }),
    __metadata("design:type", Date)
], DepartmentResponseDto.prototype, "createdAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: '2023-01-01T00:00:00.000Z',
        description: 'Department last update timestamp'
    }),
    __metadata("design:type", Date)
], DepartmentResponseDto.prototype, "updatedAt", void 0);
class CreateDepartmentResponseDto {
}
exports.CreateDepartmentResponseDto = CreateDepartmentResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 'Department created successfully',
        description: 'Success message'
    }),
    __metadata("design:type", String)
], CreateDepartmentResponseDto.prototype, "message", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        type: DepartmentResponseDto,
        description: 'Created department data'
    }),
    __metadata("design:type", DepartmentResponseDto)
], CreateDepartmentResponseDto.prototype, "data", void 0);
class UpdateDepartmentResponseDto {
}
exports.UpdateDepartmentResponseDto = UpdateDepartmentResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 'Department updated successfully',
        description: 'Success message'
    }),
    __metadata("design:type", String)
], UpdateDepartmentResponseDto.prototype, "message", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        type: DepartmentResponseDto,
        description: 'Updated department data'
    }),
    __metadata("design:type", DepartmentResponseDto)
], UpdateDepartmentResponseDto.prototype, "data", void 0);
class DeleteDepartmentResponseDto {
}
exports.DeleteDepartmentResponseDto = DeleteDepartmentResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 'Department deleted successfully',
        description: 'Success message'
    }),
    __metadata("design:type", String)
], DeleteDepartmentResponseDto.prototype, "message", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 1,
        description: 'Deleted department ID'
    }),
    __metadata("design:type", Number)
], DeleteDepartmentResponseDto.prototype, "departmentId", void 0);
class DepartmentListResponseDto {
}
exports.DepartmentListResponseDto = DepartmentListResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        type: [DepartmentResponseDto],
        description: 'Array of department data'
    }),
    __metadata("design:type", Array)
], DepartmentListResponseDto.prototype, "data", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 'Departments retrieved successfully',
        description: 'Success message'
    }),
    __metadata("design:type", String)
], DepartmentListResponseDto.prototype, "message", void 0);
//# sourceMappingURL=department-response.dto.js.map