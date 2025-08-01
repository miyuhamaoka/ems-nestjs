export declare enum UserRole {
    ADMIN = "admin",
    USER = "user"
}
export declare class RegisterDto {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role?: UserRole;
}
