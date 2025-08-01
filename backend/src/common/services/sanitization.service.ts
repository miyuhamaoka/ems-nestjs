import { Injectable } from '@nestjs/common';
import * as sanitizeHtml from 'sanitize-html';

@Injectable()
export class SanitizationService {
  /**
   * Sanitize HTML content to prevent XSS attacks
   */
  sanitizeHtml(input: string): string {
    if (!input || typeof input !== 'string') {
      return input;
    }

    return sanitizeHtml(input, {
      allowedTags: [], // No HTML tags allowed
      allowedAttributes: {},
      disallowedTagsMode: 'discard',
    });
  }

  /**
   * Sanitize text input by removing potentially dangerous characters
   */
  sanitizeText(input: string): string {
    if (!input || typeof input !== 'string') {
      return input;
    }

    // Remove null bytes and control characters
    return input
      .replace(/\0/g, '') // Remove null bytes
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '') // Remove control characters
      .trim();
  }

  /**
   * Sanitize email input
   */
  sanitizeEmail(email: string): string {
    if (!email || typeof email !== 'string') {
      return email;
    }

    return email
      .toLowerCase()
      .trim()
      .replace(/[^\w@.-]/g, ''); // Only allow word characters, @, ., and -
  }

  /**
   * Sanitize phone number input
   */
  sanitizePhone(phone: string): string {
    if (!phone || typeof phone !== 'string') {
      return phone;
    }

    return phone
      .replace(/[^\d+\-\s()]/g, '') // Only allow digits, +, -, spaces, and parentheses
      .trim();
  }

  /**
   * Sanitize numeric input
   */
  sanitizeNumber(input: any): number | null {
    if (input === null || input === undefined || input === '') {
      return null;
    }

    const num = Number(input);
    return isNaN(num) ? null : num;
  }

  /**
   * Sanitize object recursively
   */
  sanitizeObject(obj: any): any {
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
      const sanitized: any = {};
      for (const [key, value] of Object.entries(obj)) {
        const sanitizedKey = this.sanitizeText(key);
        sanitized[sanitizedKey] = this.sanitizeObject(value);
      }
      return sanitized;
    }

    return obj;
  }

  /**
   * Remove sensitive information from logs
   */
  sanitizeForLogging(obj: any): any {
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

    const sanitizeRecursive = (target: any, path: string = '') => {
      if (!target || typeof target !== 'object') {
        return target;
      }

      if (Array.isArray(target)) {
        return target.map((item, index) => 
          sanitizeRecursive(item, `${path}[${index}]`)
        );
      }

      const result: any = {};
      for (const [key, value] of Object.entries(target)) {
        const lowerKey = key.toLowerCase();
        const currentPath = path ? `${path}.${key}` : key;

        if (sensitiveFields.some(field => lowerKey.includes(field))) {
          result[key] = '[REDACTED]';
        } else if (typeof value === 'object' && value !== null) {
          result[key] = sanitizeRecursive(value, currentPath);
        } else {
          result[key] = value;
        }
      }
      return result;
    };

    return sanitizeRecursive(sanitized);
  }

  /**
   * Validate and sanitize SQL-like input to prevent injection
   */
  sanitizeSqlInput(input: string): string {
    if (!input || typeof input !== 'string') {
      return input;
    }

    // Remove common SQL injection patterns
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
}