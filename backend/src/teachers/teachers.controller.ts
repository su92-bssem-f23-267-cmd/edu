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
import { TeachersService } from './teachers.service';
import { CreateTeacherDto } from './dto/create-teacher.dto';
import { UpdateTeacherDto } from './dto/update-teacher.dto';
import { TeacherQueryDto } from './dto/teacher-query.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Teachers')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('teachers')
export class TeachersController {
  constructor(private readonly teachersService: TeachersService) {}

  @Roles('ADMIN')
  @Post()
  @ApiOperation({ summary: 'Create a new teacher profile (Admin Only)' })
  @ApiResponse({ status: 201, description: 'Teacher profile successfully created.' })
  @ApiResponse({ status: 400, description: 'Invalid input / role mismatch.' })
  @ApiResponse({ status: 409, description: 'Employee ID or User ID profile already exists.' })
  create(@Body() createTeacherDto: CreateTeacherDto) {
    return this.teachersService.create(createTeacherDto);
  }

  @Roles('ADMIN', 'TEACHER')
  @Get()
  @ApiOperation({ summary: 'Get all teacher profiles (Admin and Teacher)' })
  @ApiResponse({ status: 200, description: 'Return list of teacher profiles.' })
  findAll(@Query() query: TeacherQueryDto, @CurrentUser() user: any) {
    return this.teachersService.findAll(query, user);
  }

  @Roles('ADMIN', 'TEACHER')
  @Get(':id')
  @ApiOperation({ summary: 'Get teacher profile by ID (RBAC Protected)' })
  @ApiResponse({ status: 200, description: 'Return teacher details.' })
  @ApiResponse({ status: 404, description: 'Teacher profile not found.' })
  findOne(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: any) {
    return this.teachersService.findOne(id, user);
  }

  @Roles('ADMIN')
  @Patch(':id')
  @ApiOperation({ summary: 'Update teacher profile (Admin Only)' })
  @ApiResponse({ status: 200, description: 'Teacher profile successfully updated.' })
  @ApiResponse({ status: 404, description: 'Teacher profile not found.' })
  @ApiResponse({ status: 409, description: 'Employee ID already in use.' })
  update(@Param('id', ParseIntPipe) id: number, @Body() updateTeacherDto: UpdateTeacherDto) {
    return this.teachersService.update(id, updateTeacherDto);
  }

  @Roles('ADMIN')
  @Delete(':id')
  @ApiOperation({ summary: 'Soft delete teacher profile (Admin Only)' })
  @ApiResponse({ status: 200, description: 'Teacher profile successfully deleted.' })
  @ApiResponse({ status: 404, description: 'Teacher profile not found.' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.teachersService.remove(id);
  }
}
