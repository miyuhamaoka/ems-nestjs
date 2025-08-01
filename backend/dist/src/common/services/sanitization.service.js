"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SanitizationService = void 0;
const common_1 = require("@nestjs/common");
const sanitizeHtml = require("sanitize-html");
let SanitizationService = class SanitizationService {
    sanitizeHtml(input) {
        if (!input || typeof input !== 'string') {
            return input;
        }
        return sanitizeHtml(input, {
            allowedTags: [],
            allowedAttributes: {},
            disallowedTagsMode: 'discard',
        });
    }
    sanitizeText(input) {
        if (!input || typeof input !== 'string') {
            return input;
        }
        return input
            .replace(/\0/g, '')
            .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
            .trim();
    }
    sanitizeEmail(email) {
        if (!email || typeof email !== 'string') {
            return email;
        }
        return email
            .toLowerCase()
            .trim()
            .replace(/[^\w@.-]/g, '');
    }
    sanitizePhone(phone) {
        if (!phone || typeof phone !== 'string') {
            return phone;
        }
        return phone
            .replace(/[^\d+\-\s()]/g, '')
            .trim();
    }
    sanitizeNumber(input) {
        if (input === null || input === undefined || input === '') {
            return null;
        }
        const num = Number(input);
        return isNaN(num) ? null : num;
    }
    sanitizeObject(obj) {
        if (obj === null || obj === undefined) {
            return obj;
        }
        if (typeof obj === 'string') {
            return this.sanitizeText(obj);
        }
        if (typeof obj === 'number' || typeof obj === 'boolean') {
            return obj;
        }
        if (Array.isArray(obj)) {
            return obj.map(item => this.sanitizeObject(item));
        }
        if (typeof obj === 'object') {
            const sanitized = {};
            for (const [key, value] of Object.entries(obj)) {
                const sanitizedKey = this.sanitizeText(key);
                sanitized[sanitizedKey] = this.sanitizeObject(value);
            }
            return sanitized;
        }
        return obj;
    }
    sanitizeForLogging(obj) {
        if (!obj || typeof obj !== 'object') {
            return obj;
        }
        const sensitiveFields = [
            'password',
            'token',
            'secret',
            'key',
            'authorization',
            'cookie',
            'session',
            'jwt',
            'auth',
            'credential',
        ];
        const sanitized = { ...obj };
        const sanitizeRecursive = (target, path = '') => {
            if (!target || typeof target !== 'object') {
                return target;
            }
            if (Array.isArray(target)) {
                return target.map((item, index) => sanitizeRecursive(item, `${path}[${index}]`));
            }
            const result = {};
            for (const [key, value] of Object.entries(target)) {
                const lowerKey = key.toLowerCase();
                const currentPath = path ? `${path}.${key}` : key;
                if (sensitiveFields.some(field => lowerKey.includes(field))) {
                    result[key] = '[REDACTED]';
                }
                else if (typeof value === 'object' && value !== null) {
                    result[key] = sanitizeRecursive(value, currentPath);
                }
                else {
                    result[key] = value;
                }
            }
            return result;
        };
        return sanitizeRecursive(sanitized);
    }
    sanitizeSqlInput(input) {
        if (!input || typeof input !== 'string') {
            return input;
        }
        const sqlPatterns = [
            /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|EXECUTE|UNION|SCRIPT)\b)/gi,
            /(--|\/\*|\*\/|;|'|"|`)/g,
            /(\bOR\b|\bAND\b)\s+\d+\s*=\s*\d+/gi,
            /(\bOR\b|\bAND\b)\s+['"]?\w+['"]?\s*=\s*['"]?\w+['"]?/gi,
        ];
        let sanitized = input;
        sqlPatterns.forEach(pattern => {
            sanitized = sanitized.replace(pattern, '');
        });
        return sanitized.trim();
    }
};
exports.SanitizationService = SanitizationService;
exports.SanitizationService = SanitizationService = __decorate([
    (0, common_1.Injectable)()
], SanitizationService);
//# sourceMappingURL=sanitization.service.js.map