import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { LibrarianModule } from './librarian/librarian.module';
import { ReaderModule } from './reader/reader.module';

@Module({
  imports: [AuthModule, ReaderModule, LibrarianModule],
})
export class AppModule {}
