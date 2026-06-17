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
import { CalendarEventsService } from './calendar-events.service';
import { CreateCalendarEventDto } from './dto/create-calendar-event.dto';
import { UpdateCalendarEventDto } from './dto/update-calendar-event.dto';
import { CalendarEventQueryDto } from './dto/calendar-event-query.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Calendar Events & Dashboard')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller()
export class CalendarEventsController {
  constructor(private readonly calendarEventsService: CalendarEventsService) {}

  @Roles('ADMIN')
  @Post('calendar-events')
  @ApiOperation({ summary: 'Create a calendar event (Admin Only)' })
  @ApiResponse({ status: 201, description: 'Event created.' })
  create(@Body() dto: CreateCalendarEventDto, @CurrentUser() user: any) {
    return this.calendarEventsService.create(dto, user.id);
  }

  @Roles('ADMIN', 'TEACHER', 'PARENT', 'STUDENT')
  @Get('calendar-events')
  @ApiOperation({ summary: 'List calendar events (RBAC target audience filtered)' })
  findAll(@Query() query: CalendarEventQueryDto, @CurrentUser() user: any) {
    return this.calendarEventsService.findAll(query, user);
  }

  @Roles('ADMIN', 'TEACHER', 'PARENT', 'STUDENT')
  @Get('calendar-events/:id')
  @ApiOperation({ summary: 'Get calendar event details by ID' })
  findOne(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: any) {
    return this.calendarEventsService.findOne(id, user);
  }

  @Roles('ADMIN')
  @Patch('calendar-events/:id')
  @ApiOperation({ summary: 'Update a calendar event (Admin Only)' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateCalendarEventDto,
    @CurrentUser() user: any,
  ) {
    return this.calendarEventsService.update(id, dto, user.id);
  }

  @Roles('ADMIN')
  @Delete('calendar-events/:id')
  @ApiOperation({ summary: 'Soft delete a calendar event (Admin Only)' })
  remove(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: any) {
    return this.calendarEventsService.remove(id, user.id);
  }

  // Unified Dashboard Schedule APIs
  @Roles('ADMIN', 'TEACHER', 'PARENT', 'STUDENT')
  @Get('calendar/dashboard')
  @ApiOperation({ summary: 'Get unified dashboard statistics (today schedule, holidays, events)' })
  getDashboard(@CurrentUser() user: any) {
    return this.calendarEventsService.getDashboard(user);
  }

  @Roles('ADMIN', 'TEACHER', 'PARENT', 'STUDENT')
  @Get('calendar/upcoming-events')
  @ApiOperation({ summary: 'Get list of upcoming calendar events' })
  async getUpcomingEvents(@CurrentUser() user: any) {
    const result = await this.calendarEventsService.getDashboard(user);
    return result.upcomingEvents;
  }

  @Roles('ADMIN', 'TEACHER', 'PARENT', 'STUDENT')
  @Get('calendar/today')
  @ApiOperation({ summary: 'Get details of today\'s classes and events' })
  async getTodayDetails(@CurrentUser() user: any) {
    const result = await this.calendarEventsService.getDashboard(user);
    const todayStr = new Date().toISOString().split('T')[0];
    const todayEvents = result.upcomingEvents.filter((ev) => {
      const evStart = ev.startDate.split('T')[0];
      return evStart === todayStr;
    });

    return {
      todayClasses: result.todayClasses,
      todayEvents,
    };
  }
}
