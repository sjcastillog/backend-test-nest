import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { MailService } from '../mail/mail.service';
import * as bcrypt from 'bcrypt';

jest.mock('bcrypt');

describe('AuthService', () => {
  let service: AuthService;

  const mockUsersService = {
    findByEmail: jest.fn(),
    create: jest.fn(),
    findById: jest.fn(),
  };

  const mockJwtService = {
    sign: jest.fn(),
  };

  const mockMailService = {
    sendPasswordReset: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: mockUsersService },
        { provide: JwtService, useValue: mockJwtService },
        { provide: MailService, useValue: mockMailService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // Test 1: Registro exitoso
  it('should register a new user', async () => {
    const registerDto = {
      name: 'John Doe',
      email: 'john@example.com',
      password: 'Password123!',
    };

    mockUsersService.findByEmail.mockResolvedValue(null);
    (bcrypt.hash as jest.Mock).mockResolvedValue('hashedPassword');
    mockUsersService.create.mockResolvedValue({ id: 'user-123', ...registerDto });
    mockJwtService.sign.mockReturnValue('jwt-token');

    const result = await service.register(registerDto);

    expect(result).toHaveProperty('access_token');
    expect(result).toHaveProperty('user');
  });

  // Test 2: Email ya existe
  it('should throw error if email exists', async () => {
    const registerDto = {
      name: 'John Doe',
      email: 'john@example.com',
      password: 'Password123!',
    };

    mockUsersService.findByEmail.mockResolvedValue({ id: 'existing-user' });

    await expect(service.register(registerDto)).rejects.toThrow(ConflictException);
  });

  // Test 3: Login exitoso
  it('should login user successfully', async () => {
    const loginDto = {
      email: 'john@example.com',
      password: 'Password123!',
    };

    const user = { id: 'user-123', email: loginDto.email, password: 'hashedPassword' };

    mockUsersService.findByEmail.mockResolvedValue(user);
    (bcrypt.compare as jest.Mock).mockResolvedValue(true);
    mockJwtService.sign.mockReturnValue('jwt-token');

    const result = await service.login(loginDto);

    expect(result).toHaveProperty('access_token');
    expect(result).toHaveProperty('user');
  });
});