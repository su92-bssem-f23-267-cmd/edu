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
import { ExamSchedulesService } from './exam-schedules.service';
import { CreateExamScheduleDto } from './dto/create-exam-schedule.dto';
import { UpdateExamScheduleDto } from './dto/update-exam-schedule.dto';
import { ExamScheduleQueryDto } from './dto/exam-schedule-query.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Exam Schedules')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('exam-schedules')
export class ExamSchedulesController {
  constructor(private readonly schedulesService: ExamSchedulesService) {}

  @Roles('ADMIN')
  @Post()
  @ApiOperation({ summary: 'Create an exam schedule slot (Admin Only)' })
  @ApiResponse({ status: 201, description: 'Exam schedule created successfully.' })
  create(@Body() dto: CreateExamScheduleDto, @CurrentUser() user: any) {
    return this.schedulesService.create(dto, user.id);
  }

  @Roles('ADMIN', 'TEACHER', 'PARENT', 'STUDENT')
  @Get()
  @ApiOperation({ summary: 'List and filter exam schedules' })
  findAll(@Query() query: ExamScheduleQueryDto) {
    return this.schedulesService.findAll(query);
  }

  @Roles('ADMIN', 'TEACHER', 'PARENT', 'STUDENT')
  @Get(':id')
  @ApiOperation({ summary: 'Get details of a specific exam schedule slot' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.schedulesService.findOne(id);
  }

  @Roles('ADMIN')
  @Patch(':id')
  @ApiOperation({ summary: 'Update an exam schedule slot (Admin Only)' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateExamScheduleDto,
  ) {
    return this.schedulesService.update(id, dto);
  }

  @Roles('ADMIN')
  @Delete(':id')
  @ApiOperation({ summary: 'Soft delete an exam schedule slot (Admin Only)' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.schedulesService.remove(id);
  }
}
