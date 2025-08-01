"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EnhancedValidationPipe = void 0;
const common_1 = require("@nestjs/common");
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
let EnhancedValidationPipe = class EnhancedValidationPipe {
    async transform(value, { metatype }) {
        if (!metatype || !this.toValidate(metatype)) {
            return value;
        }
        const object = (0, class_transformer_1.plainToInstance)(metatype, value);
        const errors = await (0, class_validator_1.validate)(object, {
            whitelist: true,
            forbidNonWhitelisted: true,
            transform: true,
            validationError: {
                target: false,
                value: false,
            },
        });
        if (errors.length > 0) {
            const formattedErrors = this.formatValidationErrors(errors);
            throw new common_1.BadRequestException({
                statusCode: 400,
                errorCode: 'VALIDATION_ERROR',
                message: 'Validation failed',
                timestamp: new Date().toISOString(),
                details: {
                    fields: formattedErrors,
                    totalErrors: errors.length,
                },
            });
        }
        return object;
    }
    toValidate(metatype) {
        const types = [String, Boolean, Number, Array, Object];
        return !types.includes(metatype);
    }
    formatValidationErrors(errors) {
        const formattedErrors = {};
        errors.forEach((error) => {
            const field = error.property;
            const constraints = error.constraints;
            if (constraints) {
                formattedErrors[field] = Object.values(constraints);
            }
            if (error.children && error.children.length > 0) {
                const nestedErrors = this.formatValidationErrors(error.children);
                Object.keys(nestedErrors).forEach((nestedField) => {
                    const fullFieldName = `${field}.${nestedField}`;
                    formattedErrors[fullFieldName] = nestedErrors[nestedField];
                });
            }
        });
        return formattedErrors;
    }
};
exports.EnhancedValidationPipe = EnhancedValidationPipe;
exports.EnhancedValidationPipe = EnhancedValidationPipe = __decorate([
    (0, common_1.Injectable)()
], EnhancedValidationPipe);
//# sourceMappingURL=validation.pipe.js.map