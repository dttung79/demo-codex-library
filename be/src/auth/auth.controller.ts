import { Body, Controller, Post, Res } from '@nestjs/common';
import { Response } from 'express';
import {
  ACCESS_TOKEN_COOKIE,
  ACCESS_TOKEN_TTL_SECONDS,
  REFRESH_TOKEN_COOKIE,
  REFRESH_TOKEN_TTL_SECONDS,
} from './auth.constants';
import { AuthService } from './auth.service';
import { LoginRequestDto } from './dto/login-request.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  async login(@Body() body: LoginRequestDto, @Res({ passthrough: true }) res: Response) {
    const authResponse = await this.authService.login(body);

    const secure = process.env.NODE_ENV === 'production';

    res.cookie(ACCESS_TOKEN_COOKIE, authResponse.accessToken, {
      httpOnly: true,
      secure,
      sameSite: 'lax',
      maxAge: ACCESS_TOKEN_TTL_SECONDS * 1000,
    });

    res.cookie(REFRESH_TOKEN_COOKIE, authResponse.refreshToken, {
      httpOnly: true,
      secure,
      sameSite: 'lax',
      maxAge: REFRESH_TOKEN_TTL_SECONDS * 1000,
    });

    return authResponse;
  }

  @Post('logout')
  async logout(@Res({ passthrough: true }) res: Response) {
    const secure = process.env.NODE_ENV === 'production';

    res.cookie(ACCESS_TOKEN_COOKIE, '', {
      httpOnly: true,
      secure,
      sameSite: 'lax',
      maxAge: 0,
    });

    res.cookie(REFRESH_TOKEN_COOKIE, '', {
      httpOnly: true,
      secure,
      sameSite: 'lax',
      maxAge: 0,
    });

    return { success: true };
  }
}
