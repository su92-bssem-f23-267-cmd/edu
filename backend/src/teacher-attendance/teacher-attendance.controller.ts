import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
  ParseIntPipe,
  ForbiddenException,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { TeacherAttendanceService } from './teacher-attendance.service';
import { MarkTeacherAttendanceDto } from './dto/mark-teacher-attendance.dto';
import { TeacherAttendanceQueryDto } from './dto/teacher-attendance-query.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Teacher Attendance')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('attendance/teachers')
export class TeacherAttendanceController {
  constructor(private readonly teacherAttendanceService: TeacherAttendanceService) {}

  @Roles('ADMIN')
  @Post('mark')
  @ApiOperation({ summary: 'Mark attendance for a teacher (Admin Only)' })
  @ApiResponse({ status: 201, description: 'Attendance record created.' })
  @ApiResponse({ status: 400, description: 'Invalid teacher ID or date.' })
  @ApiResponse({ status: 409, description: 'Attendance already marked for this teacher and date.' })
  mark(@Body() dto: MarkTeacherAttendanceDto, @CurrentUser() user: any) {
    return this.teacherAttendanceService.mark(dto, user);
  }

  @Roles('ADMIN', 'TEACHER')
  @Get()
  @ApiOperation({ summary: 'Retrieve teacher attendance records (RBAC filtered)' })
  @ApiResponse({ status: 200, description: 'Return list of teacher attendance.' })
  findAll(@Query() query: TeacherAttendanceQueryDto, @CurrentUser() user: any) {
    return this.teacherAttendanceService.findAll(query, user);
  }

  @Roles('ADMIN', 'TEACHER')
  @Get(':teacherId')
  @ApiOperation({ summary: 'Get all attendance records for a specific teacher' })
  @ApiResponse({ status: 200, description: 'Return teacher attendance history.' })
  @ApiResponse({ status: 404, description: 'Teacher not found.' })
  findByTeacher(
    @Param('teacherId', ParseIntPipe) teacherId: number,
    @Query() query: TeacherAttendanceQueryDto,
    @CurrentUser() user: any,
  ) {
    // If current user is a teacher, verify they are only requesting their own ID
    if (user.role?.name === 'TEACHER') {
      // The service will validate this anyway, but passing it down as forcedTeacherId
      return this.teacherAttendanceService.findAll(
        { ...query, teacherId: undefined },
        { ...user, forcedTeacherId: teacherId },
      );
    }
    // Admin can request any
    return this.teacherAttendanceService.findAll(
      { ...query, teacherId: undefined },
      { ...user, forcedTeacherId: teacherId },
    );
  }

  @Roles('ADMIN')
  @Patch(':id')
  @ApiOperation({ summary: 'Update teacher attendance record status (Admin Only)' })
  @ApiResponse({ status: 200, description: 'Attendance status updated successfully.' })
  @ApiResponse({ status: 404, description: 'Record not found.' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body('status') status: string,
    @Body('remarks') remarks: string,
    @CurrentUser() user: any,
  ) {
    return this.teacherAttendanceService.update(id, status, remarks, user);
  }

  @Roles('ADMIN')
  @Delete(':id')
  @ApiOperation({ summary: 'Delete teacher attendance record (Admin Only)' })
  @ApiResponse({ status: 200, description: 'Attendance record deleted.' })
  @ApiResponse({ status: 404, description: 'Record not found.' })
  remove(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: any) {
    return this.teacherAttendanceService.remove(id, user);
  }
}
