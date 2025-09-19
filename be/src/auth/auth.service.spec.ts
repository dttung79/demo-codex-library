import { InternalServerErrorException, UnauthorizedException } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { AuthApiError } from '@supabase/supabase-js';
import { ACCESS_TOKEN_TTL_SECONDS, SUPABASE_AUTH_CLIENT } from './auth.constants';
import { AuthService } from './auth.service';

const jwtTestModule = JwtModule.register({
  secret: 'test-secret',
  signOptions: { expiresIn: ACCESS_TOKEN_TTL_SECONDS },
});

describe('AuthService', () => {
  const signInWithPassword = jest.fn();
  const supabaseAuthMock = {
    auth: {
      signInWithPassword,
    },
  };

  let service: AuthService;

  beforeEach(async () => {
    signInWithPassword.mockReset();
    const moduleRef = await Test.createTestingModule({
      imports: [jwtTestModule],
      providers: [
        AuthService,
        {
          provide: SUPABASE_AUTH_CLIENT,
          useValue: supabaseAuthMock,
        },
      ],
    }).compile();

    service = moduleRef.get(AuthService);
  });

  it('returns sanitized session payload when Supabase login succeeds', async () => {
    const now = Math.floor(Date.now() / 1000) + 900;

    signInWithPassword.mockResolvedValue({
      data: {
        session: {
          access_token: 'supabase-access-token',
          refresh_token: 'supabase-refresh-token',
          expires_at: now,
          user: {
            id: 'user-id',
            email: 'reader@example.com',
            user_metadata: {
              role: 'reader',
            },
          },
        },
      },
      error: null,
    });

    const result = await service.login({
      email: 'reader@example.com',
      password: 'Secret123',
    });

    expect(result.user).toEqual({
      id: 'user-id',
      email: 'reader@example.com',
      role: 'reader',
    });
    expect(result.accessToken).toEqual(expect.any(String));
    expect(result.refreshToken).toEqual(expect.any(String));
    expect(result.expiresAt).toBe(now);
  });

  it('maps Supabase AuthApiError to UnauthorizedException', async () => {
    signInWithPassword.mockResolvedValue({
      data: { session: null },
      error: new AuthApiError('Invalid login credentials', 400, 'Invalid login credentials'),
    });

    await expect(
      service.login({ email: 'reader@example.com', password: 'WrongPass' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('throws when user role metadata is missing', async () => {
    signInWithPassword.mockResolvedValue({
      data: {
        session: {
          access_token: 'supabase-access-token',
          refresh_token: 'supabase-refresh-token',
          expires_at: 123,
          user: {
            id: 'user-id',
            email: 'reader@example.com',
            user_metadata: {},
          },
        },
      },
      error: null,
    });

    await expect(
      service.login({ email: 'reader@example.com', password: 'Secret123' }),
    ).rejects.toBeInstanceOf(InternalServerErrorException);
  });
});
