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
import { TeacherAssignmentsService } from './teacher-assignments.service';
import { CreateAssignmentDto } from './dto/create-assignment.dto';
import { UpdateAssignmentDto } from './dto/update-assignment.dto';
import { BaseQueryDto } from '../common/dto/query.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Teacher Assignments')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('teacher-assignments')
export class TeacherAssignmentsController {
  constructor(private readonly teacherAssignmentsService: TeacherAssignmentsService) {}

  @Roles('ADMIN')
  @Post()
  @ApiOperation({ summary: 'Create a new teacher assignment (Admin Only)' })
  @ApiResponse({ status: 201, description: 'Assignment successfully created.' })
  @ApiResponse({ status: 400, description: 'Invalid input / relationship mismatch.' })
  @ApiResponse({ status: 409, description: 'Assignment combination already exists.' })
  create(@Body() createAssignmentDto: CreateAssignmentDto) {
    return this.teacherAssignmentsService.create(createAssignmentDto);
  }

  @Roles('ADMIN', 'TEACHER')
  @Get()
  @ApiOperation({ summary: 'Get all teacher assignments (Admin and Teacher)' })
  @ApiResponse({ status: 200, description: 'Return list of assignments.' })
  findAll(@Query() query: BaseQueryDto, @CurrentUser() user: any) {
    return this.teacherAssignmentsService.findAll(query, user);
  }

  @Roles('ADMIN', 'TEACHER')
  @Get(':id')
  @ApiOperation({ summary: 'Get teacher assignment by ID (Admin and Teacher)' })
  @ApiResponse({ status: 200, description: 'Return assignment details.' })
  @ApiResponse({ status: 404, description: 'Assignment not found.' })
  findOne(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: any) {
    return this.teacherAssignmentsService.findOne(id, user);
  }

  @Roles('ADMIN')
  @Patch(':id')
  @ApiOperation({ summary: 'Update teacher assignment (Admin Only)' })
  @ApiResponse({ status: 200, description: 'Assignment successfully updated.' })
  @ApiResponse({ status: 404, description: 'Assignment not found.' })
  @ApiResponse({ status: 409, description: 'Assignment combination already exists.' })
  update(@Param('id', ParseIntPipe) id: number, @Body() updateAssignmentDto: UpdateAssignmentDto) {
    return this.teacherAssignmentsService.update(id, updateAssignmentDto);
  }

  @Roles('ADMIN')
  @Delete(':id')
  @ApiOperation({ summary: 'Soft delete teacher assignment (Admin Only)' })
  @ApiResponse({ status: 200, description: 'Assignment successfully deleted.' })
  @ApiResponse({ status: 404, description: 'Assignment not found.' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.teacherAssignmentsService.remove(id);
  }
}
