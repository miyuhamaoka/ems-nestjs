"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const jwt_1 = require("@nestjs/jwt");
const typeorm_1 = require("@nestjs/typeorm");
const bcrypt = require("bcrypt");
const auth_service_1 = require("./auth.service");
const user_entity_1 = require("./entities/user.entity");
const register_dto_1 = require("./dto/register.dto");
const common_1 = require("@nestjs/common");
jest.mock('bcrypt');
const mockedBcrypt = bcrypt;
describe('AuthService', () => {
    let service;
    let userRepository;
    let jwtService;
    const mockUser = {
        id: 1,
        email: 'test@example.com',
        password: 'hashedPassword',
        firstName: 'Test',
        lastName: 'User',
        role: register_dto_1.UserRole.USER,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        hashPassword: jest.fn(),
        validatePassword: jest.fn(),
    };
    const mockUserRepository = {
        findOne: jest.fn(),
        create: jest.fn(),
        save: jest.fn(),
        findOneBy: jest.fn(),
    };
    const mockJwtService = {
        sign: jest.fn(),
    };
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            providers: [
                auth_service_1.AuthService,
                {
                    provide: (0, typeorm_1.getRepositoryToken)(user_entity_1.User),
                    useValue: mockUserRepository,
                },
                {
                    provide: jwt_1.JwtService,
                    useValue: mockJwtService,
                },
            ],
        }).compile();
        service = module.get(auth_service_1.AuthService);
        userRepository = module.get((0, typeorm_1.getRepositoryToken)(user_entity_1.User));
        jwtService = module.get(jwt_1.JwtService);
        jest.clearAllMocks();
    });
    it('should be defined', () => {
        expect(service).toBeDefined();
    });
    describe('register', () => {
        const registerDto = {
            email: 'test@example.com',
            password: 'password123',
            firstName: 'Test',
            lastName: 'User',
            role: register_dto_1.UserRole.USER,
        };
        it('should successfully register a new user', async () => {
            userRepository.findOne.mockResolvedValue(null);
            mockedBcrypt.hash.mockResolvedValue('hashedPassword');
            userRepository.create.mockReturnValue(mockUser);
            userRepository.save.mockResolvedValue(mockUser);
            jwtService.sign.mockReturnValue('jwt-token');
            const result = await service.register(registerDto);
            expect(userRepository.findOne).toHaveBeenCalledWith({
                where: { email: registerDto.email },
            });
            expect(mockedBcrypt.hash).toHaveBeenCalledWith(registerDto.password, 10);
            expect(userRepository.create).toHaveBeenCalledWith({
                email: registerDto.email,
                password: 'hashedPassword',
                firstName: registerDto.firstName,
                lastName: registerDto.lastName,
                role: registerDto.role,
            });
            expect(userRepository.save).toHaveBeenCalledWith(mockUser);
            expect(jwtService.sign).toHaveBeenCalledWith({
                sub: mockUser.id,
                email: mockUser.email,
                role: mockUser.role,
            });
            expect(result).toEqual({
                access_token: 'jwt-token',
                user: {
                    id: mockUser.id,
                    email: mockUser.email,
                    firstName: mockUser.firstName,
                    lastName: mockUser.lastName,
                    role: mockUser.role,
                    isActive: mockUser.isActive,
                    createdAt: mockUser.createdAt,
                    updatedAt: mockUser.updatedAt,
                },
            });
        });
        it('should throw ConflictException if email already exists', async () => {
            userRepository.findOne.mockResolvedValue(mockUser);
            await expect(service.register(registerDto)).rejects.toThrow(common_1.ConflictException);
            expect(userRepository.findOne).toHaveBeenCalledWith({
                where: { email: registerDto.email },
            });
            expect(mockedBcrypt.hash).not.toHaveBeenCalled();
            expect(userRepository.create).not.toHaveBeenCalled();
            expect(userRepository.save).not.toHaveBeenCalled();
        });
    });
    describe('login', () => {
        const loginDto = {
            email: 'test@example.com',
            password: 'password123',
        };
        it('should successfully login with valid credentials', async () => {
            userRepository.findOne.mockResolvedValue(mockUser);
            mockedBcrypt.compare.mockResolvedValue(true);
            jwtService.sign.mockReturnValue('jwt-token');
            const result = await service.login(loginDto);
            expect(userRepository.findOne).toHaveBeenCalledWith({
                where: { email: loginDto.email },
            });
            expect(mockedBcrypt.compare).toHaveBeenCalledWith(loginDto.password, mockUser.password);
            expect(jwtService.sign).toHaveBeenCalledWith({
                sub: mockUser.id,
                email: mockUser.email,
                role: mockUser.role,
            });
            expect(result).toEqual({
                access_token: 'jwt-token',
                user: {
                    id: mockUser.id,
                    email: mockUser.email,
                    firstName: mockUser.firstName,
                    lastName: mockUser.lastName,
                    role: mockUser.role,
                    isActive: mockUser.isActive,
                    createdAt: mockUser.createdAt,
                    updatedAt: mockUser.updatedAt,
                },
            });
        });
        it('should throw UnauthorizedException if user not found', async () => {
            userRepository.findOne.mockResolvedValue(null);
            await expect(service.login(loginDto)).rejects.toThrow(common_1.UnauthorizedException);
            expect(userRepository.findOne).toHaveBeenCalledWith({
                where: { email: loginDto.email },
            });
            expect(mockedBcrypt.compare).not.toHaveBeenCalled();
            expect(jwtService.sign).not.toHaveBeenCalled();
        });
        it('should throw UnauthorizedException if password is invalid', async () => {
            userRepository.findOne.mockResolvedValue(mockUser);
            mockedBcrypt.compare.mockResolvedValue(false);
            await expect(service.login(loginDto)).rejects.toThrow(common_1.UnauthorizedException);
            expect(userRepository.findOne).toHaveBeenCalledWith({
                where: { email: loginDto.email },
            });
            expect(mockedBcrypt.compare).toHaveBeenCalledWith(loginDto.password, mockUser.password);
            expect(jwtService.sign).not.toHaveBeenCalled();
        });
        it('should throw UnauthorizedException if user is inactive', async () => {
            const inactiveUser = {
                ...mockUser,
                isActive: false,
                hashPassword: jest.fn(),
                validatePassword: jest.fn(),
            };
            userRepository.findOne.mockResolvedValue(inactiveUser);
            mockedBcrypt.compare.mockResolvedValue(true);
            await expect(service.login(loginDto)).rejects.toThrow(common_1.UnauthorizedException);
            expect(userRepository.findOne).toHaveBeenCalledWith({
                where: { email: loginDto.email },
            });
            expect(mockedBcrypt.compare).toHaveBeenCalledWith(loginDto.password, inactiveUser.password);
            expect(jwtService.sign).not.toHaveBeenCalled();
        });
    });
    describe('validateUser', () => {
        it('should return user data if credentials are valid', async () => {
            userRepository.findOne.mockResolvedValue(mockUser);
            mockedBcrypt.compare.mockResolvedValue(true);
            const result = await service.validateUser('test@example.com', 'password123');
            expect(userRepository.findOne).toHaveBeenCalledWith({
                where: { email: 'test@example.com' },
            });
            expect(mockedBcrypt.compare).toHaveBeenCalledWith('password123', mockUser.password);
            expect(result).toEqual({
                id: mockUser.id,
                email: mockUser.email,
                firstName: mockUser.firstName,
                lastName: mockUser.lastName,
                role: mockUser.role,
                isActive: mockUser.isActive,
                createdAt: mockUser.createdAt,
                updatedAt: mockUser.updatedAt,
            });
        });
        it('should return null if user not found', async () => {
            userRepository.findOne.mockResolvedValue(null);
            const result = await service.validateUser('test@example.com', 'password123');
            expect(userRepository.findOne).toHaveBeenCalledWith({
                where: { email: 'test@example.com' },
            });
            expect(mockedBcrypt.compare).not.toHaveBeenCalled();
            expect(result).toBeNull();
        });
        it('should return null if password is invalid', async () => {
            userRepository.findOne.mockResolvedValue(mockUser);
            mockedBcrypt.compare.mockResolvedValue(false);
            const result = await service.validateUser('test@example.com', 'wrongpassword');
            expect(userRepository.findOne).toHaveBeenCalledWith({
                where: { email: 'test@example.com' },
            });
            expect(mockedBcrypt.compare).toHaveBeenCalledWith('wrongpassword', mockUser.password);
            expect(result).toBeNull();
        });
        it('should return null if user is inactive', async () => {
            const inactiveUser = {
                ...mockUser,
                isActive: false,
                hashPassword: jest.fn(),
                validatePassword: jest.fn(),
            };
            userRepository.findOne.mockResolvedValue(inactiveUser);
            mockedBcrypt.compare.mockResolvedValue(true);
            const result = await service.validateUser('test@example.com', 'password123');
            expect(userRepository.findOne).toHaveBeenCalledWith({
                where: { email: 'test@example.com' },
            });
            expect(mockedBcrypt.compare).toHaveBeenCalledWith('password123', inactiveUser.password);
            expect(result).toBeNull();
        });
    });
    describe('findById', () => {
        it('should return user by id', async () => {
            userRepository.findOneBy.mockResolvedValue(mockUser);
            const result = await service.findById(1);
            expect(userRepository.findOneBy).toHaveBeenCalledWith({ id: 1 });
            expect(result).toEqual(mockUser);
        });
        it('should return null if user not found', async () => {
            userRepository.findOneBy.mockResolvedValue(null);
            const result = await service.findById(999);
            expect(userRepository.findOneBy).toHaveBeenCalledWith({ id: 999 });
            expect(result).toBeNull();
        });
    });
});
//# sourceMappingURL=auth.service.spec.js.map