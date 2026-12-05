import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { hash } from 'bcrypt';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let authService: AuthService;
  const jwtService = { signAsync: jest.fn().mockResolvedValue('signed-token') };

  const EMAIL = 'wiktoria@example.com';
  const PASSWORD = 'correct-password';
  let passwordHash: string;

  beforeAll(async () => {
    // Cost 4 (the minimum) keeps the test fast; the app uses 12.
    passwordHash = await hash(PASSWORD, 4);
  });

  beforeEach(async () => {
    const config: Record<string, string> = {
      ADMIN_EMAIL: EMAIL,
      ADMIN_PASSWORD_HASH: passwordHash,
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: JwtService, useValue: jwtService },
        {
          provide: ConfigService,
          useValue: { getOrThrow: (key: string) => config[key] },
        },
      ],
    }).compile();

    jest.clearAllMocks();
    authService = module.get<AuthService>(AuthService);
  });

  describe('login', () => {
    it('returns an access token for the correct email and password', async () => {
      await expect(authService.login(EMAIL, PASSWORD)).resolves.toEqual({
        accessToken: 'signed-token',
      });
      expect(jwtService.signAsync).toHaveBeenCalledWith({ sub: 'admin' });
    });

    it('ignores case and surrounding spaces in the email', async () => {
      await expect(
        authService.login('  Wiktoria@Example.com ', PASSWORD),
      ).resolves.toEqual({ accessToken: 'signed-token' });
    });

    it('rejects a wrong email', async () => {
      await expect(
        authService.login('someone@example.com', PASSWORD),
      ).rejects.toThrow(UnauthorizedException);
      expect(jwtService.signAsync).not.toHaveBeenCalled();
    });

    it('rejects a wrong password', async () => {
      await expect(authService.login(EMAIL, 'wrong-password')).rejects.toThrow(
        UnauthorizedException,
      );
      expect(jwtService.signAsync).not.toHaveBeenCalled();
    });
  });
});
