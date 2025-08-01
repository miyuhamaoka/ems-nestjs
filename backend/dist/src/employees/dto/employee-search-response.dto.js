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
exports.EmployeeSearchResponseDto = exports.PaginationMeta = void 0;
const swagger_1 = require("@nestjs/swagger");
const employee_response_dto_1 = require("./employee-response.dto");
class PaginationMeta {
}
exports.PaginationMeta = PaginationMeta;
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 1,
        description: 'Current page number'
    }),
    __metadata("design:type", Number)
], PaginationMeta.prototype, "currentPage", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 10,
        description: 'Number of items per page'
    }),
    __metadata("design:type", Number)
], PaginationMeta.prototype, "itemsPerPage", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 50,
        description: 'Total number of items'
    }),
    __metadata("design:type", Number)
], PaginationMeta.prototype, "totalItems", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 5,
        description: 'Total number of pages'
    }),
    __metadata("design:type", Number)
], PaginationMeta.prototype, "totalPages", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: true,
        description: 'Whether there is a next page'
    }),
    __metadata("design:type", Boolean)
], PaginationMeta.prototype, "hasNextPage", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: false,
        description: 'Whether there is a previous page'
    }),
    __metadata("design:type", Boolean)
], PaginationMeta.prototype, "hasPreviousPage", void 0);
class EmployeeSearchResponseDto {
}
exports.EmployeeSearchResponseDto = EmployeeSearchResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        type: [employee_response_dto_1.EmployeeResponseDto],
        description: 'Array of employee data'
    }),
    __metadata("design:type", Array)
], EmployeeSearchResponseDto.prototype, "data", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        type: PaginationMeta,
        description: 'Pagination metadata'
    }),
    __metadata("design:type", PaginationMeta)
], EmployeeSearchResponseDto.prototype, "meta", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 'Employees retrieved successfully',
        description: 'Success message'
    }),
    __metadata("design:type", String)
], EmployeeSearchResponseDto.prototype, "message", void 0);
//# sourceMappingURL=employee-search-response.dto.js.map