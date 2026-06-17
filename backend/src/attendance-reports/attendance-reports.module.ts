import { Module } from '@nestjs/common';
import { AttendanceReportsService } from './attendance-reports.service';
import { AttendanceReportsController } from './attendance-reports.controller';

@Module({
  controllers: [AttendanceReportsController],
  providers: [AttendanceReportsService],
  exports: [AttendanceReportsService],
})
export class AttendanceReportsModule {}
