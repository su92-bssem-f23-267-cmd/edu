import {
  Controller,
  Get,
  Query,
  Param,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { AttendanceAnalyticsService } from './attendance-analytics.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Attendance Analytics')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('attendance/analytics')
export class AttendanceAnalyticsController {
  constructor(private readonly analyticsService: AttendanceAnalyticsService) {}

  @Roles('ADMIN', 'TEACHER')
  @Get('overview')
  @ApiOperation({ summary: 'Get overall student attendance rate and daily trends' })
  @ApiQuery({ name: 'dateFrom', required: false, description: 'Start date (YYYY-MM-DD)' })
  @ApiQuery({ name: 'dateTo', required: false, description: 'End date (YYYY-MM-DD)' })
  getOverview(@Query('dateFrom') dateFrom?: string, @Query('dateTo') dateTo?: string) {
    return this.analyticsService.getOverview(dateFrom, dateTo);
  }

  @Roles('ADMIN', 'TEACHER')
  @Get('class')
  @ApiOperation({ summary: 'Get attendance percentage comparison across classes' })
  @ApiQuery({ name: 'dateFrom', required: false, description: 'Start date (YYYY-MM-DD)' })
  @ApiQuery({ name: 'dateTo', required: false, description: 'End date (YYYY-MM-DD)' })
  getClassComparison(@Query('dateFrom') dateFrom?: string, @Query('dateTo') dateTo?: string) {
    return this.analyticsService.getClassComparison(dateFrom, dateTo);
  }

  @Roles('ADMIN', 'TEACHER', 'PARENT', 'STUDENT')
  @Get('student/:studentId')
  @ApiOperation({ summary: 'Get student attendance distribution and history trends' })
  @ApiQuery({ name: 'dateFrom', required: false, description: 'Start date (YYYY-MM-DD)' })
  @ApiQuery({ name: 'dateTo', required: false, description: 'End date (YYYY-MM-DD)' })
  getStudentAnalytics(
    @Param('studentId', ParseIntPipe) studentId: number,
    @Query('dateFrom') dateFrom: string,
    @Query('dateTo') dateTo: string,
    @CurrentUser() user: any,
  ) {
    return this.analyticsService.getStudentAnalytics(studentId, dateFrom, dateTo, user);
  }

  @Roles('ADMIN', 'TEACHER')
  @Get('teacher/:teacherId')
  @ApiOperation({ summary: 'Get teacher attendance distribution and history trends' })
  @ApiQuery({ name: 'dateFrom', required: false, description: 'Start date (YYYY-MM-DD)' })
  @ApiQuery({ name: 'dateTo', required: false, description: 'End date (YYYY-MM-DD)' })
  getTeacherAnalytics(
    @Param('teacherId', ParseIntPipe) teacherId: number,
    @Query('dateFrom') dateFrom: string,
    @Query('dateTo') dateTo: string,
    @CurrentUser() user: any,
  ) {
    return this.analyticsService.getTeacherAnalytics(teacherId, dateFrom, dateTo, user);
  }
}
