import { Module } from '@nestjs/common';
import { SmsDashboardController } from './sms-dashboard.controller';
import { SmsDashboardService } from './sms-dashboard.service';

@Module({
  controllers: [SmsDashboardController],
  providers: [SmsDashboardService],
})
export class SmsDashboardModule {}
