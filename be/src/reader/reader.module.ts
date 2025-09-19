import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { ReaderController } from './reader.controller';

@Module({
  imports: [AuthModule],
  controllers: [ReaderController],
})
export class ReaderModule {}
