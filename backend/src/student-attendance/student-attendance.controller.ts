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
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { StudentAttendanceService } from './student-attendance.service';
import { MarkStudentAttendanceDto } from './dto/mark-student-attendance.dto';
import { BulkMarkStudentAttendanceDto } from './dto/bulk-mark-student-attendance.dto';
import { StudentAttendanceQueryDto } from './dto/student-attendance-query.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Student Attendance')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('attendance/students')
export class StudentAttendanceController {
  constructor(private readonly studentAttendanceService: StudentAttendanceService) {}

  @Roles('ADMIN', 'TEACHER')
  @Post('mark')
  @ApiOperation({ summary: 'Mark attendance for a student (Admin/Teacher)' })
  @ApiResponse({ status: 201, description: 'Attendance record created.' })
  @ApiResponse({ status: 400, description: 'Invalid student profile or payload.' })
  @ApiResponse({ status: 409, description: 'Attendance already marked for student on this date.' })
  mark(@Body() dto: MarkStudentAttendanceDto, @CurrentUser() user: any) {
    return this.studentAttendanceService.mark(dto, user);
  }

  @Roles('ADMIN', 'TEACHER')
  @Post('bulk-mark')
  @ApiOperation({ summary: 'Bulk mark student attendance for class/section' })
  @ApiResponse({ status: 201, description: 'Attendance records created or updated.' })
  @ApiResponse({ status: 400, description: 'Validation failed or mismatched student list.' })
  bulkMark(@Body() dto: BulkMarkStudentAttendanceDto, @CurrentUser() user: any) {
    return this.studentAttendanceService.bulkMark(dto, user);
  }

  @Roles('ADMIN', 'TEACHER', 'PARENT', 'STUDENT')
  @Get()
  @ApiOperation({ summary: 'Retrieve student attendance records (RBAC filtered)' })
  @ApiResponse({ status: 200, description: 'Return filtered list of student attendance.' })
  findAll(@Query() query: StudentAttendanceQueryDto, @CurrentUser() user: any) {
    return this.studentAttendanceService.findAll(query, user);
  }

  @Roles('ADMIN', 'TEACHER', 'PARENT', 'STUDENT')
  @Get(':studentId')
  @ApiOperation({ summary: 'Get all attendance records for a specific student' })
  @ApiResponse({ status: 200, description: 'Return attendance history.' })
  @ApiResponse({ status: 404, description: 'Student not found.' })
  findByStudent(
    @Param('studentId', ParseIntPipe) studentId: number,
    @Query() query: StudentAttendanceQueryDto,
    @CurrentUser() user: any,
  ) {
    // Note: We use query parameters for pagination, but filter only for studentId
    return this.studentAttendanceService.findAll(
      { ...query, classId: undefined, sectionId: undefined },
      { ...user, forcedStudentId: studentId },
    );
  }

  @Roles('ADMIN', 'TEACHER')
  @Patch(':id')
  @ApiOperation({ summary: 'Update student attendance record status' })
  @ApiResponse({ status: 200, description: 'Attendance status successfully updated.' })
  @ApiResponse({ status: 404, description: 'Record not found.' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body('status') status: string,
    @Body('remarks') remarks: string,
    @CurrentUser() user: any,
  ) {
    return this.studentAttendanceService.update(id, status, remarks, user);
  }

  @Roles('ADMIN', 'TEACHER')
  @Delete(':id')
  @ApiOperation({ summary: 'Delete student attendance record' })
  @ApiResponse({ status: 200, description: 'Attendance record deleted.' })
  @ApiResponse({ status: 404, description: 'Record not found.' })
  remove(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: any) {
    return this.studentAttendanceService.remove(id, user);
  }
}
