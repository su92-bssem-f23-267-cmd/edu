import {
  Controller,
  Get,
  Query,
  Param,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { AttendanceReportsService } from './attendance-reports.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Attendance Reports')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('attendance/reports')
export class AttendanceReportsController {
  constructor(private readonly reportsService: AttendanceReportsService) {}

  @Roles('ADMIN', 'TEACHER')
  @Get('daily')
  @ApiOperation({ summary: 'Get daily student attendance statistics summary' })
  @ApiQuery({ name: 'date', required: false, description: 'Date (YYYY-MM-DD)' })
  @ApiQuery({ name: 'classId', type: Number, required: false })
  @ApiQuery({ name: 'sectionId', type: Number, required: false })
  getDailyReport(
    @Query('date') date: string,
    @Query('classId') classId?: number,
    @Query('sectionId') sectionId?: number,
  ) {
    return this.reportsService.getDailyReport(
      date,
      classId ? Number(classId) : undefined,
      sectionId ? Number(sectionId) : undefined,
    );
  }

  @Roles('ADMIN', 'TEACHER')
  @Get('monthly')
  @ApiOperation({ summary: 'Get monthly student attendance trends and student breakdown' })
  @ApiQuery({ name: 'year', type: Number, required: true })
  @ApiQuery({ name: 'month', type: Number, required: true })
  @ApiQuery({ name: 'classId', type: Number, required: false })
  @ApiQuery({ name: 'sectionId', type: Number, required: false })
  getMonthlyReport(
    @Query('year') year: number,
    @Query('month') month: number,
    @Query('classId') classId?: number,
    @Query('sectionId') sectionId?: number,
  ) {
    return this.reportsService.getMonthlyReport(
      Number(year),
      Number(month),
      classId ? Number(classId) : undefined,
      sectionId ? Number(sectionId) : undefined,
    );
  }

  @Roles('ADMIN', 'TEACHER')
  @Get('class')
  @ApiOperation({ summary: 'Get summary statistics for a class' })
  @ApiQuery({ name: 'classId', type: Number, required: true })
  @ApiQuery({ name: 'sectionId', type: Number, required: false })
  @ApiQuery({ name: 'dateFrom', required: false, description: 'YYYY-MM-DD' })
  @ApiQuery({ name: 'dateTo', required: false, description: 'YYYY-MM-DD' })
  getClassReport(
    @Query('classId') classId: number,
    @Query('sectionId') sectionId?: number,
    @Query('dateFrom') dateFrom?: string,
    @Query('dateTo') dateTo?: string,
  ) {
    return this.reportsService.getClassReport(
      Number(classId),
      sectionId ? Number(sectionId) : undefined,
      dateFrom,
      dateTo,
    );
  }

  @Roles('ADMIN', 'TEACHER', 'PARENT', 'STUDENT')
  @Get('student/:studentId')
  @ApiOperation({ summary: 'Get student attendance stats history (RBAC Protected)' })
  @ApiQuery({ name: 'dateFrom', required: false, description: 'YYYY-MM-DD' })
  @ApiQuery({ name: 'dateTo', required: false, description: 'YYYY-MM-DD' })
  getStudentReport(
    @Param('studentId', ParseIntPipe) studentId: number,
    @Query('dateFrom') dateFrom: string,
    @Query('dateTo') dateTo: string,
    @CurrentUser() user: any,
  ) {
    return this.reportsService.getStudentReport(studentId, dateFrom, dateTo, user);
  }

  @Roles('ADMIN', 'TEACHER')
  @Get('teacher/:teacherId')
  @ApiOperation({ summary: 'Get teacher attendance stats history (RBAC Protected)' })
  @ApiQuery({ name: 'dateFrom', required: false, description: 'YYYY-MM-DD' })
  @ApiQuery({ name: 'dateTo', required: false, description: 'YYYY-MM-DD' })
  getTeacherReport(
    @Param('teacherId', ParseIntPipe) teacherId: number,
    @Query('dateFrom') dateFrom: string,
    @Query('dateTo') dateTo: string,
    @CurrentUser() user: any,
  ) {
    return this.reportsService.getTeacherReport(teacherId, dateFrom, dateTo, user);
  }
}
