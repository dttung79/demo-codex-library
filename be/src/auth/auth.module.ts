import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { createClient } from '@supabase/supabase-js';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { ACCESS_TOKEN_TTL_SECONDS, SUPABASE_AUTH_CLIENT } from './auth.constants';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RolesGuard } from './guards/roles.guard';

@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_SECRET ?? 'local-dev-jwt-secret',
      signOptions: { expiresIn: ACCESS_TOKEN_TTL_SECONDS },
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    JwtAuthGuard,
    RolesGuard,
    {
      provide: SUPABASE_AUTH_CLIENT,
      useFactory: () =>
        createClient(
          process.env.SUPABASE_URL ?? 'https://localhost',
          process.env.SUPABASE_SERVICE_ROLE_KEY ?? 'local-anon-key',
          {
            auth: {
              autoRefreshToken: false,
              persistSession: false,
            },
          },
        ),
    },
  ],
  exports: [AuthService, JwtModule, JwtAuthGuard, RolesGuard, SUPABASE_AUTH_CLIENT],
})
export class AuthModule {}
