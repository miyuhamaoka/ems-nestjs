import { Transform } from 'class-transformer';
import * as sanitizeHtml from 'sanitize-html';

/**
 * Decorator to sanitize HTML content
 */
export function SanitizeHtml() {
  return Transform(({ value }) => {
    if (!value || typeof value !== 'string') {
      return value;
    }
    
    return sanitizeHtml(value, {
      allowedTags: [], // No HTML tags allowed
      allowedAttributes: {},
      disallowedTagsMode: 'discard',
    });
  });
}

/**
 * Decorator to sanitize text input
 */
export function SanitizeText() {
  return Transform(({ value }) => {
    if (!value || typeof value !== 'string') {
      return value;
    }
    
    return value
      .replace(/\0/g, '') // Remove null bytes
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '') // Remove control characters
      .trim();
  });
}

/**
 * Decorator to sanitize email input
 */
export function SanitizeEmail() {
  return Transform(({ value }) => {
    if (!value || typeof value !== 'string') {
      return value;
    }
    
    return value
      .toLowerCase()
      .trim()
      .replace(/[^\w@.-]/g, ''); // Only allow word characters, @, ., and -
  });
}

/**
 * Decorator to sanitize phone number input
 */
export function SanitizePhone() {
  return Transform(({ value }) => {
    if (!value || typeof value !== 'string') {
      return value;
    }
    
    return value
      .replace(/[^\d+\-\s()]/g, '') // Only allow digits, +, -, spaces, and parentheses
      .trim();
  });
}

/**
 * Decorator to prevent SQL injection in search terms
 */
export function SanitizeSql() {
  return Transform(({ value }) => {
    if (!value || typeof value !== 'string') {
      return value;
    }

    // Remove common SQL injection patterns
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