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
import { StudentsService } from './students.service';
import { CreateStudentDto } from './dto/create-student.dto';
import { UpdateStudentDto } from './dto/update-student.dto';
import { StudentQueryDto } from './dto/student-query.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Students')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('students')
export class StudentsController {
  constructor(private readonly studentsService: StudentsService) {}

  @Roles('ADMIN')
  @Post()
  @ApiOperation({ summary: 'Create a new student profile (Admin Only)' })
  @ApiResponse({ status: 201, description: 'Student profile successfully created.' })
  @ApiResponse({ status: 400, description: 'Invalid input / role mismatch.' })
  @ApiResponse({ status: 409, description: 'Admission number or roll number already in use.' })
  create(@Body() createStudentDto: CreateStudentDto) {
    return this.studentsService.create(createStudentDto);
  }

  @Roles('ADMIN', 'TEACHER', 'PARENT', 'STUDENT')
  @Get()
  @ApiOperation({ summary: 'Get all student profiles (RBAC Filtered)' })
  @ApiResponse({ status: 200, description: 'Return list of student profiles.' })
  findAll(@Query() query: StudentQueryDto, @CurrentUser() user: any) {
    return this.studentsService.findAll(query, user);
  }

  @Roles('ADMIN', 'TEACHER', 'PARENT', 'STUDENT')
  @Get(':id')
  @ApiOperation({ summary: 'Get student profile by ID (RBAC Protected)' })
  @ApiResponse({ status: 200, description: 'Return student details.' })
  @ApiResponse({ status: 404, description: 'Student not found.' })
  findOne(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: any) {
    return this.studentsService.findOne(id, user);
  }

  @Roles('ADMIN')
  @Patch(':id')
  @ApiOperation({ summary: 'Update student profile (Admin Only)' })
  @ApiResponse({ status: 200, description: 'Student profile successfully updated.' })
  @ApiResponse({ status: 404, description: 'Student not found.' })
  @ApiResponse({ status: 409, description: 'Admission number or roll number already in use.' })
  update(@Param('id', ParseIntPipe) id: number, @Body() updateStudentDto: UpdateStudentDto) {
    return this.studentsService.update(id, updateStudentDto);
  }

  @Roles('ADMIN')
  @Patch(':id/status')
  @ApiOperation({ summary: 'Activate/Deactivate student profile (Admin Only)' })
  @ApiResponse({ status: 200, description: 'Student status updated successfully.' })
  @ApiResponse({ status: 404, description: 'Student not found.' })
  updateStatus(@Param('id', ParseIntPipe) id: number, @Body('isActive') isActive: boolean) {
    return this.studentsService.updateStatus(id, isActive);
  }

  @Roles('ADMIN')
  @Delete(':id')
  @ApiOperation({ summary: 'Soft delete student profile (Admin Only)' })
  @ApiResponse({ status: 200, description: 'Student profile successfully deleted.' })
  @ApiResponse({ status: 404, description: 'Student not found.' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.studentsService.remove(id);
  }
}
