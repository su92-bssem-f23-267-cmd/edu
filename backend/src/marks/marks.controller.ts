import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  Query,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { MarksService } from './marks.service';
import { SubmitMarksDto } from './dto/submit-marks.dto';
import { MarkQueryDto } from './dto/mark-query.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Marks & Grading')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('marks')
export class MarksController {
  constructor(private readonly marksService: MarksService) {}

  @Roles('ADMIN', 'TEACHER')
  @Post('submit')
  @ApiOperation({ summary: 'Submit/Update student marks in bulk (Admin/Teacher Only)' })
  @ApiResponse({ status: 201, description: 'Marks entry submitted successfully.' })
  submit(@Body() dto: SubmitMarksDto, @CurrentUser() user: any) {
    return this.marksService.submit(dto, user.id);
  }

  @Roles('ADMIN', 'TEACHER', 'PARENT', 'STUDENT')
  @Get()
  @ApiOperation({ summary: 'List and filter marks entries (RBAC filtered)' })
  findAll(@Query() query: MarkQueryDto, @CurrentUser() user: any) {
    return this.marksService.findAll(query, user);
  }

  @Roles('ADMIN', 'TEACHER')
  @Get('schedules/:examScheduleId')
  @ApiOperation({ summary: 'Get marks entries for a specific exam schedule slot (Admin/Teacher Only)' })
  getMarksBySchedule(
    @Param('examScheduleId', ParseIntPipe) examScheduleId: number,
    @CurrentUser() user: any,
  ) {
    return this.marksService.getMarksBySchedule(examScheduleId, user);
  }
}
