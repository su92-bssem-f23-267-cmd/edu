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
  NotFoundException,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { TimetablesService } from './timetables.service';
import { CreateTimetableDto } from './dto/create-timetable.dto';
import { UpdateTimetableDto } from './dto/update-timetable.dto';
import { BulkCreateTimetableDto } from './dto/bulk-create-timetable.dto';
import { TimetableQueryDto } from './dto/timetable-query.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { PrismaService } from '../prisma/prisma.service';
import { DayOfWeek } from '@prisma/client';

@ApiTags('Timetables')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('timetables')
export class TimetablesController {
  constructor(
    private readonly timetablesService: TimetablesService,
    private readonly prisma: PrismaService,
  ) {}

  @Roles('ADMIN')
  @Post()
  @ApiOperation({ summary: 'Create a timetable slot (Admin Only)' })
  @ApiResponse({ status: 201, description: 'Timetable slot created.' })
  @ApiResponse({ status: 400, description: 'Validation or logic error.' })
  @ApiResponse({ status: 409, description: 'Conflict detected (double-booking).' })
  create(@Body() dto: CreateTimetableDto, @CurrentUser() user: any) {
    return this.timetablesService.create(dto, user.id);
  }

  @Roles('ADMIN')
  @Post('bulk')
  @ApiOperation({ summary: 'Bulk create timetable slots (Admin Only)' })
  @ApiResponse({ status: 201, description: 'All timetable slots created successfully.' })
  @ApiResponse({ status: 409, description: 'Conflict detected in one of the slots (transaction rolled back).' })
  bulkCreate(@Body() dto: BulkCreateTimetableDto, @CurrentUser() user: any) {
    return this.timetablesService.bulkCreate(dto, user.id);
  }

  @Roles('ADMIN', 'TEACHER', 'PARENT', 'STUDENT')
  @Get()
  @ApiOperation({ summary: 'Retrieve timetable slots (RBAC filtered)' })
  findAll(@Query() query: TimetableQueryDto, @CurrentUser() user: any) {
    return this.timetablesService.findAll(query, user);
  }

  // STUDENT Timetables
  @Roles('STUDENT')
  @Get('students/me')
  @ApiOperation({ summary: 'Get student\'s own timetable' })
  async getMyTimetable(@Query() query: TimetableQueryDto, @CurrentUser() user: any) {
    const student = await this.prisma.studentProfile.findUnique({
      where: { userId: user.id },
    });
    if (!student) throw new ForbiddenException('Student profile not found.');
    return this.timetablesService.findAll(
      { ...query, classId: student.classId, sectionId: student.sectionId },
      user,
    );
  }

  @Roles('STUDENT')
  @Get('students/me/today')
  @ApiOperation({ summary: 'Get student\'s own today\'s schedule' })
  async getMyTodaySchedule(@Query() query: TimetableQueryDto, @CurrentUser() user: any) {
    const student = await this.prisma.studentProfile.findUnique({
      where: { userId: user.id },
    });
    if (!student) throw new ForbiddenException('Student profile not found.');
    const days = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
    const todayDay = days[new Date().getDay()] as DayOfWeek;

    return this.timetablesService.findAll(
      { ...query, classId: student.classId, sectionId: student.sectionId, dayOfWeek: todayDay, isActive: 'true' },
      user,
    );
  }

  @Roles('STUDENT')
  @Get('students/me/weekly')
  @ApiOperation({ summary: 'Get student\'s own weekly consolidated schedule' })
  async getMyWeeklySchedule(@CurrentUser() user: any) {
    const student = await this.prisma.studentProfile.findUnique({
      where: { userId: user.id },
    });
    if (!student) throw new ForbiddenException('Student profile not found.');

    const records = await this.prisma.timetable.findMany({
      where: {
        classId: student.classId,
        sectionId: student.sectionId,
        deletedAt: null,
        isActive: true,
      },
      include: {
        class: true,
        section: true,
        subject: true,
        teacher: { include: { user: true } },
      },
    });
    return this.timetablesService.formatWeeklySchedule(records);
  }

  // PARENT Timetables
  @Roles('PARENT')
  @Get('parents/children/:studentId')
  @ApiOperation({ summary: 'Get child\'s timetable (Parent Only)' })
  async getChildTimetable(
    @Param('studentId', ParseIntPipe) studentId: number,
    @Query() query: TimetableQueryDto,
    @CurrentUser() user: any,
  ) {
    const parent = await this.prisma.parentProfile.findUnique({
      where: { userId: user.id },
    });
    if (!parent) throw new ForbiddenException('Parent profile not found.');
    const isLinked = await this.prisma.parentStudent.findUnique({
      where: { parentId_studentId: { parentId: parent.id, studentId } },
    });
    if (!isLinked) throw new ForbiddenException('Access denied: Student is not linked.');

    const student = await this.prisma.studentProfile.findUnique({
      where: { id: studentId },
    });
    if (!student) throw new NotFoundException('Student profile not found.');
    return this.timetablesService.findAll(
      { ...query, classId: student.classId, sectionId: student.sectionId },
      user,
    );
  }

  @Roles('PARENT')
  @Get('parents/children/:studentId/today')
  @ApiOperation({ summary: 'Get child\'s today\'s schedule (Parent Only)' })
  async getChildTodaySchedule(
    @Param('studentId', ParseIntPipe) studentId: number,
    @Query() query: TimetableQueryDto,
    @CurrentUser() user: any,
  ) {
    const parent = await this.prisma.parentProfile.findUnique({
      where: { userId: user.id },
    });
    if (!parent) throw new ForbiddenException('Parent profile not found.');
    const isLinked = await this.prisma.parentStudent.findUnique({
      where: { parentId_studentId: { parentId: parent.id, studentId } },
    });
    if (!isLinked) throw new ForbiddenException('Access denied: Student is not linked.');

    const student = await this.prisma.studentProfile.findUnique({
      where: { id: studentId },
    });
    if (!student) throw new NotFoundException('Student profile not found.');
    const days = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
    const todayDay = days[new Date().getDay()] as DayOfWeek;

    return this.timetablesService.findAll(
      { ...query, classId: student.classId, sectionId: student.sectionId, dayOfWeek: todayDay, isActive: 'true' },
      user,
    );
  }

  @Roles('PARENT')
  @Get('parents/children/:studentId/weekly')
  @ApiOperation({ summary: 'Get child\'s weekly consolidated schedule (Parent Only)' })
  async getChildWeeklySchedule(
    @Param('studentId', ParseIntPipe) studentId: number,
    @CurrentUser() user: any,
  ) {
    const parent = await this.prisma.parentProfile.findUnique({
      where: { userId: user.id },
    });
    if (!parent) throw new ForbiddenException('Parent profile not found.');
    const isLinked = await this.prisma.parentStudent.findUnique({
      where: { parentId_studentId: { parentId: parent.id, studentId } },
    });
    if (!isLinked) throw new ForbiddenException('Access denied: Student is not linked.');

    const student = await this.prisma.studentProfile.findUnique({
      where: { id: studentId },
    });
    if (!student) throw new NotFoundException('Student profile not found.');
    const records = await this.prisma.timetable.findMany({
      where: {
        classId: student.classId,
        sectionId: student.sectionId,
        deletedAt: null,
        isActive: true,
      },
      include: {
        class: true,
        section: true,
        subject: true,
        teacher: { include: { user: true } },
      },
    });
    return this.timetablesService.formatWeeklySchedule(records);
  }

  // CLASS Timetables
  @Roles('ADMIN', 'TEACHER', 'PARENT', 'STUDENT')
  @Get('classes/:classId')
  @ApiOperation({ summary: 'Get timetable slots for a class' })
  async getClassTimetable(
    @Param('classId', ParseIntPipe) classId: number,
    @Query() query: TimetableQueryDto,
    @CurrentUser() user: any,
  ) {
    return this.timetablesService.findAll({ ...query, classId }, user);
  }

  @Roles('ADMIN', 'TEACHER', 'PARENT', 'STUDENT')
  @Get('classes/:classId/sections/:sectionId')
  @ApiOperation({ summary: 'Get timetable slots for a section' })
  async getSectionTimetable(
    @Param('classId', ParseIntPipe) classId: number,
    @Param('sectionId', ParseIntPipe) sectionId: number,
    @Query() query: TimetableQueryDto,
    @CurrentUser() user: any,
  ) {
    return this.timetablesService.findAll({ ...query, classId, sectionId }, user);
  }

  @Roles('ADMIN', 'TEACHER', 'PARENT', 'STUDENT')
  @Get('classes/:classId/weekly')
  @ApiOperation({ summary: 'Get weekly schedule map for a class' })
  async getClassWeekly(@Param('classId', ParseIntPipe) classId: number) {
    const records = await this.prisma.timetable.findMany({
      where: { classId, deletedAt: null, isActive: true },
      include: {
        class: true,
        section: true,
        subject: true,
        teacher: { include: { user: true } },
      },
    });
    return this.timetablesService.formatWeeklySchedule(records);
  }

  // TEACHER Timetables
  @Roles('ADMIN', 'TEACHER')
  @Get('teachers/:teacherId')
  @ApiOperation({ summary: 'Get schedules assigned to a teacher' })
  async getTeacherSchedules(
    @Param('teacherId', ParseIntPipe) teacherId: number,
    @Query() query: TimetableQueryDto,
    @CurrentUser() user: any,
  ) {
    if (user.role?.name === 'TEACHER') {
      const teacher = await this.prisma.teacherProfile.findUnique({
        where: { userId: user.id },
      });
      if (!teacher || teacher.id !== teacherId) {
        throw new ForbiddenException('Access denied: You can only view your own schedules.');
      }
    }
    return this.timetablesService.findAll({ ...query, teacherId }, user);
  }

  @Roles('ADMIN', 'TEACHER')
  @Get('teachers/:teacherId/daily')
  @ApiOperation({ summary: 'Get daily timetable list for a teacher' })
  async getTeacherDailySchedule(
    @Param('teacherId', ParseIntPipe) teacherId: number,
    @Query() query: TimetableQueryDto,
    @CurrentUser() user: any,
  ) {
    if (user.role?.name === 'TEACHER') {
      const teacher = await this.prisma.teacherProfile.findUnique({
        where: { userId: user.id },
      });
      if (!teacher || teacher.id !== teacherId) {
        throw new ForbiddenException('Access denied: You can only view your own schedules.');
      }
    }
    const days = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
    const todayDay = days[new Date().getDay()] as DayOfWeek;

    return this.timetablesService.findAll({ ...query, teacherId, dayOfWeek: todayDay, isActive: 'true' }, user);
  }

  @Roles('ADMIN', 'TEACHER')
  @Get('teachers/:teacherId/weekly')
  @ApiOperation({ summary: 'Get weekly consolidated teaching load and schedule map' })
  async getTeacherWeeklySchedule(
    @Param('teacherId', ParseIntPipe) teacherId: number,
    @CurrentUser() user: any,
  ) {
    if (user.role?.name === 'TEACHER') {
      const teacher = await this.prisma.teacherProfile.findUnique({
        where: { userId: user.id },
      });
      if (!teacher || teacher.id !== teacherId) {
        throw new ForbiddenException('Access denied: You can only view your own schedules.');
      }
    }

    const records = await this.prisma.timetable.findMany({
      where: { teacherId, deletedAt: null, isActive: true },
      include: {
        class: true,
        section: true,
        subject: true,
        teacher: { include: { user: true } },
      },
    });

    const weeklyMap = await this.timetablesService.formatWeeklySchedule(records);
    const uniqueClasses = [...new Set(records.map((r) => `${r.class.name} - ${r.section.name}`))];

    return {
      teacherId,
      teachingLoadSummary: {
        totalWeeklySlots: records.length,
        assignedClassesCount: uniqueClasses.length,
        assignedClasses: uniqueClasses,
      },
      schedule: weeklyMap,
    };
  }

  @Roles('ADMIN', 'TEACHER', 'PARENT', 'STUDENT')
  @Get(':id')
  @ApiOperation({ summary: 'Get detail of a timetable slot by ID' })
  @ApiResponse({ status: 200, description: 'Return timetable details.' })
  @ApiResponse({ status: 404, description: 'Record not found.' })
  findOne(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: any) {
    return this.timetablesService.findOne(id, user);
  }

  @Roles('ADMIN')
  @Patch(':id')
  @ApiOperation({ summary: 'Update a timetable slot (Admin Only)' })
  @ApiResponse({ status: 200, description: 'Timetable updated.' })
  @ApiResponse({ status: 409, description: 'Conflict detected on update.' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateTimetableDto,
    @CurrentUser() user: any,
  ) {
    return this.timetablesService.update(id, dto, user.id);
  }

  @Roles('ADMIN')
  @Delete(':id')
  @ApiOperation({ summary: 'Soft delete a timetable slot (Admin Only)' })
  @ApiResponse({ status: 200, description: 'Timetable slot deleted.' })
  remove(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: any) {
    return this.timetablesService.remove(id, user.id);
  }

  @Roles('ADMIN')
  @Patch(':id/status')
  @ApiOperation({ summary: 'Activate/Deactivate a timetable slot (Admin Only)' })
  @ApiResponse({ status: 200, description: 'Status updated.' })
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body('isActive') isActive: boolean,
    @CurrentUser() user: any,
  ) {
    return this.timetablesService.updateStatus(id, isActive, user.id);
  }
}
