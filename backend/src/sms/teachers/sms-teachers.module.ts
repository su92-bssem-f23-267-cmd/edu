import { Module } from '@nestjs/common';
import { SmsTeachersController } from './sms-teachers.controller';
import { SmsTeachersService } from './sms-teachers.service';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [SmsTeachersController],
  providers: [SmsTeachersService],
  exports: [SmsTeachersService],
})
export class SmsTeachersModule {}
