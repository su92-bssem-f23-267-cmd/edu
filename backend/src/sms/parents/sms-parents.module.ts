import { Module } from '@nestjs/common';
import { SmsParentsController } from './sms-parents.controller';
import { SmsParentsService } from './sms-parents.service';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [SmsParentsController],
  providers: [SmsParentsService],
  exports: [SmsParentsService],
})
export class SmsParentsModule {}
