import { Module } from '@nestjs/common';
import { SmsClassesController } from './sms-classes.controller';
import { SmsClassesService } from './sms-classes.service';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [SmsClassesController],
  providers: [SmsClassesService],
  exports: [SmsClassesService],
})
export class SmsClassesModule {}
