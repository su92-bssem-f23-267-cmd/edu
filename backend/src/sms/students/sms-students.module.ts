import { Module } from '@nestjs/common';
import { SmsStudentsController } from './sms-students.controller';
import { SmsStudentsService } from './sms-students.service';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [SmsStudentsController],
  providers: [SmsStudentsService],
  exports: [SmsStudentsService],
})
export class SmsStudentsModule {}
