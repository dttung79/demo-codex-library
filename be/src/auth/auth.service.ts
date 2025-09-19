import {
  Inject,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AuthApiError } from '@supabase/supabase-js';
import { ACCESS_TOKEN_TTL_SECONDS, REFRESH_TOKEN_TTL_SECONDS, SUPABASE_AUTH_CLIENT } from './auth.constants';
import { LoginRequestDto } from './dto/login-request.dto';
import { AuthResponseDto, AuthenticatedUser, UserRole } from './dto/auth-response.dto';
import { SupabaseAuthClient } from './interfaces/supabase-auth-client.interface';

interface SignInResponse {
  session?: {
    access_token: string;
    refresh_token: string;
    expires_at: number;
    user: {
      id: string;
      email: string;
      app_metadata?: Record<string, unknown>;
      user_metadata?: Record<string, unknown>;
    };
  } | null;
}

@Injectable()
export class AuthService {
  constructor(
    @Inject(SUPABASE_AUTH_CLIENT)
    private readonly supabase: SupabaseAuthClient,
    private readonly jwtService: JwtService,
  ) {}

  async login(credentials: LoginRequestDto): Promise<AuthResponseDto> {
    const { email, password } = credentials;

    const { data, error } = await this.supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      if (error instanceof AuthApiError && error.status === 400) {
        throw new UnauthorizedException('Invalid email or password');
      }
      throw new InternalServerErrorException('Authentication failed');
    }

    const session = (data as SignInResponse | undefined)?.session;

    if (!session) {
      throw new InternalServerErrorException('Session payload was not returned');
    }

    const user = this.mapUser(session);

    const accessToken = await this.jwtService.signAsync(
      { sub: user.id, role: user.role },
      { expiresIn: ACCESS_TOKEN_TTL_SECONDS },
    );

    const refreshToken = await this.jwtService.signAsync(
      { sub: user.id, role: user.role, type: 'refresh' },
      { expiresIn: REFRESH_TOKEN_TTL_SECONDS },
    );

    return {
      accessToken,
      refreshToken,
      expiresAt: session.expires_at,
      user,
    };
  }

  private mapUser(session: NonNullable<SignInResponse['session']>): AuthenticatedUser {
    const role = this.extractRole(session);

    if (!role) {
      throw new InternalServerErrorException('User role is undefined');
    }

    return {
      id: session.user.id,
      email: session.user.email,
      role,
    };
  }

  private extractRole(session: NonNullable<SignInResponse['session']>): UserRole | undefined {
    const metadata = session.user.app_metadata ?? session.user.user_metadata ?? {};
    const maybeRole = metadata['role'];

    if (maybeRole === 'reader' || maybeRole === 'librarian') {
      return maybeRole;
    }

    return undefined;
  }
}
