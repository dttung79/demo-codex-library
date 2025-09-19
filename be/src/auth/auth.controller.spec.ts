import cookieParser from 'cookie-parser';
import { INestApplication } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AuthApiError } from '@supabase/supabase-js';
import {
  ACCESS_TOKEN_COOKIE,
  ACCESS_TOKEN_TTL_SECONDS,
  REFRESH_TOKEN_COOKIE,
  SUPABASE_AUTH_CLIENT,
} from './auth.constants';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

const jwtTestModule = JwtModule.register({
  secret: 'test-secret',
  signOptions: { expiresIn: ACCESS_TOKEN_TTL_SECONDS },
});

describe('AuthController (integration)', () => {
  let app: INestApplication;
  const signInWithPassword = jest.fn();
  const supabaseMock = {
    auth: {
      signInWithPassword,
    },
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [jwtTestModule],
      controllers: [AuthController],
      providers: [
        AuthService,
        {
          provide: SUPABASE_AUTH_CLIENT,
          useValue: supabaseMock,
        },
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    app.use(cookieParser());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    signInWithPassword.mockReset();
  });

  it('issues JWT cookies for reader account', async () => {
    signInWithPassword.mockResolvedValue({
      data: {
        session: {
          access_token: 'supabase-access-token',
          refresh_token: 'supabase-refresh-token',
          expires_at: Math.floor(Date.now() / 1000) + 900,
          user: {
            id: 'reader-id',
            email: 'reader@example.com',
            user_metadata: {
              role: 'reader',
            },
          },
        },
      },
      error: null,
    });

    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'reader@example.com', password: 'Secret123' })
      .expect(201);

    expect(response.body.user.role).toBe('reader');
    expect(response.headers['set-cookie']).toEqual(
      expect.arrayContaining([
        expect.stringContaining(ACCESS_TOKEN_COOKIE),
        expect.stringContaining(REFRESH_TOKEN_COOKIE),
      ]),
    );
  });

  it('returns 401 when credentials are invalid', async () => {
    signInWithPassword.mockResolvedValue({
      data: { session: null },
      error: new AuthApiError('Invalid login credentials', 400, 'Invalid login credentials'),
    });

    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'reader@example.com', password: 'WrongPass' })
      .expect(401);
  });

  it('clears cookies on logout', async () => {
    const logoutResponse = await request(app.getHttpServer()).post('/auth/logout').expect(201);

    expect(logoutResponse.headers['set-cookie']).toEqual(
      expect.arrayContaining([
        expect.stringContaining(`${ACCESS_TOKEN_COOKIE}=`),
        expect.stringContaining(`${REFRESH_TOKEN_COOKIE}=`),
      ]),
    );
  });
});
