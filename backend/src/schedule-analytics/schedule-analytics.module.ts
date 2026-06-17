import { Module } from '@nestjs/common';
import { ScheduleAnalyticsService } from './schedule-analytics.service';
import { ScheduleAnalyticsController } from './schedule-analytics.controller';

@Module({
  controllers: [ScheduleAnalyticsController],
  providers: [ScheduleAnalyticsService],
  exports: [ScheduleAnalyticsService],
})
export class ScheduleAnalyticsModule {}
