import cookieParser from 'cookie-parser';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { SUPABASE_AUTH_CLIENT } from '../src/auth/auth.constants';

const signInWithPassword = jest.fn();

describe('Auth flow (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(SUPABASE_AUTH_CLIENT)
      .useValue({
        auth: {
          signInWithPassword,
        },
      })
      .compile();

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

  it('allows reader to authenticate and access reader profile', async () => {
    signInWithPassword.mockResolvedValueOnce({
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

    const loginResponse = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'reader@example.com', password: 'Secret123' })
      .expect(201);

    const cookies = loginResponse.headers['set-cookie'];

    const profileResponse = await request(app.getHttpServer())
      .get('/reader/profile')
      .set('Cookie', cookies)
      .expect(200);

    expect(profileResponse.body).toMatchObject({
      role: 'reader',
    });
  });

  it('allows librarian to access librarian dashboard', async () => {
    signInWithPassword.mockResolvedValueOnce({
      data: {
        session: {
          access_token: 'supabase-access-token',
          refresh_token: 'supabase-refresh-token',
          expires_at: Math.floor(Date.now() / 1000) + 900,
          user: {
            id: 'librarian-id',
            email: 'librarian@example.com',
            user_metadata: {
              role: 'librarian',
            },
          },
        },
      },
      error: null,
    });

    const loginResponse = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'librarian@example.com', password: 'Secret123' })
      .expect(201);

    const cookies = loginResponse.headers['set-cookie'];

    const dashboardResponse = await request(app.getHttpServer())
      .get('/librarian/dashboard')
      .set('Cookie', cookies)
      .expect(200);

    expect(dashboardResponse.body).toMatchObject({
      role: 'librarian',
    });
  });

  it('rejects protected route without session', async () => {
    await request(app.getHttpServer()).get('/reader/profile').expect(401);
  });
});
