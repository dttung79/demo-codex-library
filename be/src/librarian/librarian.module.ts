import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { LibrarianController } from './librarian.controller';

@Module({
  imports: [AuthModule],
  controllers: [LibrarianController],
})
export class LibrarianModule {}
