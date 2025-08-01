import { UserRole } from './register.dto';
export declare class UserResponseDto {
    id: number;
    email: string;
    firstName: string;
    lastName: string;
    role: UserRole;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}
export declare class AuthResponseDto {
    access_token: string;
    user: UserResponseDto;
}
export declare class LoginResponseDto extends AuthResponseDto {
    message: string;
}
export declare class RegisterResponseDto extends AuthResponseDto {
    message: string;
}
