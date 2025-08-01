"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SanitizeHtml = SanitizeHtml;
exports.SanitizeText = SanitizeText;
exports.SanitizeEmail = SanitizeEmail;
exports.SanitizePhone = SanitizePhone;
exports.SanitizeSql = SanitizeSql;
const class_transformer_1 = require("class-transformer");
const sanitizeHtml = require("sanitize-html");
function SanitizeHtml() {
    return (0, class_transformer_1.Transform)(({ value }) => {
        if (!value || typeof value !== 'string') {
            return value;
        }
        return sanitizeHtml(value, {
            allowedTags: [],
            allowedAttributes: {},
            disallowedTagsMode: 'discard',
        });
    });
}
function SanitizeText() {
    return (0, class_transformer_1.Transform)(({ value }) => {
        if (!value || typeof value !== 'string') {
            return value;
        }
        return value
            .replace(/\0/g, '')
            .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
            .trim();
    });
}
function SanitizeEmail() {
    return (0, class_transformer_1.Transform)(({ value }) => {
        if (!value || typeof value !== 'string') {
            return value;
        }
        return value
            .toLowerCase()
            .trim()
            .replace(/[^\w@.-]/g, '');
    });
}
function SanitizePhone() {
    return (0, class_transformer_1.Transform)(({ value }) => {
        if (!value || typeof value !== 'string') {
            return value;
        }
        return value
            .replace(/[^\d+\-\s()]/g, '')
            .trim();
    });
}
function SanitizeSql() {
    return (0, class_transformer_1.Transform)(({ value }) => {
        if (!value || typeof value !== 'string') {
            return value;
        }
        const sqlPatterns = [
            /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|EXECUTE|UNION|SCRIPT)\b)/gi,
            /(--|\/\*|\*\/|;|'|"|`)/g,
            /(\bOR\b|\bAND\b)\s+\d+\s*=\s*\d+/gi,
            /(\bOR\b|\bAND\b)\s+['"]?\w+['"]?\s*=\s*['"]?\w+['"]?/gi,
        ];
        let sanitized = value;
        sqlPatterns.forEach(pattern => {
            sanitized = sanitized.replace(pattern, '');
        });
        return sanitized.trim();
    });
}
//# sourceMappingURL=sanitize.decorator.js.map