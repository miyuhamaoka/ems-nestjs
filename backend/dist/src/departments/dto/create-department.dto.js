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
exports.CreateDepartmentDto = void 0;
const class_validator_1 = require("class-validator");
const swagger_1 = require("@nestjs/swagger");
const sanitize_decorator_1 = require("../../common/decorators/sanitize.decorator");
class CreateDepartmentDto {
}
exports.CreateDepartmentDto = CreateDepartmentDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 'Engineering',
        description: 'Department name (must be unique)',
        minLength: 1,
        maxLength: 100
    }),
    (0, class_validator_1.IsString)({ message: 'Department name must be a string' }),
    (0, class_validator_1.IsNotEmpty)({ message: 'Department name is required' }),
    (0, class_validator_1.MinLength)(1, { message: 'Department name cannot be empty' }),
    (0, class_validator_1.MaxLength)(100, { message: 'Department name must not exceed 100 characters' }),
    (0, class_validator_1.Matches)(/^[a-zA-Z0-9\s\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF&\-\.]+$/, {
        message: 'Department name must contain only letters, numbers, spaces, and basic punctuation'
    }),
    (0, sanitize_decorator_1.SanitizeText)(),
    __metadata("design:type", String)
], CreateDepartmentDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        example: 'Software development and engineering department',
        description: 'Department description (optional)',
        maxLength: 500
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)({ message: 'Department description must be a string' }),
    (0, class_validator_1.MaxLength)(500, { message: 'Department description must not exceed 500 characters' }),
    (0, sanitize_decorator_1.SanitizeText)(),
    __metadata("design:type", String)
], CreateDepartmentDto.prototype, "description", void 0);
//# sourceMappingURL=create-department.dto.js.map