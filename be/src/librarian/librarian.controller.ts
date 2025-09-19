import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { Request } from 'express';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';

@Controller('librarian')
@UseGuards(JwtAuthGuard, RolesGuard)
export class LibrarianController {
  @Get('dashboard')
  @Roles('librarian')
  getDashboard(@Req() req: Request) {
    return {
      librarianId: req.user?.sub,
      role: 'librarian',
      stats: {
        totalBooks: 1200,
        activeLoans: 87,
      },
    };
  }
}
