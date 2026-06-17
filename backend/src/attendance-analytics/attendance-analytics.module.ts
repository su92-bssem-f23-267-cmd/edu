import { Module } from '@nestjs/common';
import { AttendanceAnalyticsService } from './attendance-analytics.service';
import { AttendanceAnalyticsController } from './attendance-analytics.controller';

@Module({
  controllers: [AttendanceAnalyticsController],
  providers: [AttendanceAnalyticsService],
  exports: [AttendanceAnalyticsService],
})
export class AttendanceAnalyticsModule {}
