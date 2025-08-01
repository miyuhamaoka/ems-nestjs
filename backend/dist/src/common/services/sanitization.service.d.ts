export declare class SanitizationService {
    sanitizeHtml(input: string): string;
    sanitizeText(input: string): string;
    sanitizeEmail(email: string): string;
    sanitizePhone(phone: string): string;
    sanitizeNumber(input: any): number | null;
    sanitizeObject(obj: any): any;
    sanitizeForLogging(obj: any): any;
    sanitizeSqlInput(input: string): string;
}
