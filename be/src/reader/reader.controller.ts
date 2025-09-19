import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { Request } from 'express';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';

@Controller('reader')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ReaderController {
  @Get('profile')
  @Roles('reader')
  getProfile(@Req() req: Request) {
    return {
      id: req.user?.sub,
      role: 'reader',
      preferences: {
        favouriteGenre: 'science-fiction',
      },
    };
  }
}
