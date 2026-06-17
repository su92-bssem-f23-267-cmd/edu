import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ScheduleAnalyticsService } from './schedule-analytics.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

@ApiTags('Schedule Analytics')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('schedule-analytics')
export class ScheduleAnalyticsController {
  constructor(private readonly analyticsService: ScheduleAnalyticsService) {}

  @Roles('ADMIN', 'TEACHER')
  @Get('teacher-workload')
  @ApiOperation({ summary: 'Get total weekly teaching workload load per teacher' })
  @ApiResponse({ status: 200, description: 'Return teacher workload analysis.' })
  getTeacherWorkload() {
    return this.analyticsService.getTeacherWorkload();
  }

  @Roles('ADMIN', 'TEACHER')
  @Get('class-utilization')
  @ApiOperation({ summary: 'Get weekly booked slots ratio cross classes' })
  @ApiResponse({ status: 200, description: 'Return class schedules utilization rates.' })
  getClassUtilization() {
    return this.analyticsService.getClassUtilization();
  }

  @Roles('ADMIN', 'TEACHER')
  @Get('subject-distribution')
  @ApiOperation({ summary: 'Get total slots booked weekly per subject' })
  @ApiResponse({ status: 200, description: 'Return subject distributions statistics.' })
  getSubjectDistribution() {
    return this.analyticsService.getSubjectDistribution();
  }
}
