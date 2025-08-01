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
exports.AttendanceListResponseDto = exports.AttendancePaginationMeta = void 0;
const swagger_1 = require("@nestjs/swagger");
const attendance_response_dto_1 = require("./attendance-response.dto");
class AttendancePaginationMeta {
}
exports.AttendancePaginationMeta = AttendancePaginationMeta;
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 1,
        description: 'Current page number'
    }),
    __metadata("design:type", Number)
], AttendancePaginationMeta.prototype, "currentPage", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 10,
        description: 'Number of items per page'
    }),
    __metadata("design:type", Number)
], AttendancePaginationMeta.prototype, "itemsPerPage", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 50,
        description: 'Total number of items'
    }),
    __metadata("design:type", Number)
], AttendancePaginationMeta.prototype, "totalItems", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 5,
        description: 'Total number of pages'
    }),
    __metadata("design:type", Number)
], AttendancePaginationMeta.prototype, "totalPages", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: true,
        description: 'Whether there is a next page'
    }),
    __metadata("design:type", Boolean)
], AttendancePaginationMeta.prototype, "hasNextPage", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: false,
        description: 'Whether there is a previous page'
    }),
    __metadata("design:type", Boolean)
], AttendancePaginationMeta.prototype, "hasPreviousPage", void 0);
class AttendanceListResponseDto {
}
exports.AttendanceListResponseDto = AttendanceListResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        type: [attendance_response_dto_1.AttendanceResponseDto],
        description: 'Array of attendance records'
    }),
    __metadata("design:type", Array)
], AttendanceListResponseDto.prototype, "data", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        type: AttendancePaginationMeta,
        description: 'Pagination metadata'
    }),
    __metadata("design:type", AttendancePaginationMeta)
], AttendanceListResponseDto.prototype, "meta", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: 'Attendance records retrieved successfully',
        description: 'Success message'
    }),
    __metadata("design:type", String)
], AttendanceListResponseDto.prototype, "message", void 0);
//# sourceMappingURL=attendance-list-response.dto.js.map