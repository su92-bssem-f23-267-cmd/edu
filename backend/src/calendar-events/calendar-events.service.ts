import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCalendarEventDto } from './dto/create-calendar-event.dto';
import { UpdateCalendarEventDto } from './dto/update-calendar-event.dto';
import { CalendarEventQueryDto } from './dto/calendar-event-query.dto';
import { TargetAudience, DayOfWeek } from '@prisma/client';

@Injectable()
export class CalendarEventsService {
  constructor(private readonly prisma: PrismaService) {}

  private normalizeDate(dateStr: string): Date {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) {
      throw new BadRequestException(`Invalid date format: ${dateStr}`);
    }
    return date;
  }

  async create(dto: CreateCalendarEventDto, userId: number) {
    const startDate = this.normalizeDate(dto.startDate);
    const endDate = this.normalizeDate(dto.endDate);

    if (startDate > endDate) {
      throw new BadRequestException('Start date cannot be after end date.');
    }

    return this.prisma.calendarEvent.create({
      data: {
        title: dto.title,
        description: dto.description,
        eventType: dto.eventType,
        startDate,
        endDate,
        location: dto.location,
        isAllDay: dto.isAllDay || false,
        targetAudience: dto.targetAudience,
        createdBy: userId,
      },
    });
  }

  async findAll(query: CalendarEventQueryDto, currentUser: any) {
    const {
      page = 1,
      limit = 10,
      search,
      sortBy,
      sortOrder,
      eventType,
      targetAudience,
      dateFrom,
      dateTo,
    } = query;
    const skip = (page - 1) * limit;

    const where: any = { deletedAt: null };

    if (eventType) where.eventType = eventType;

    if (dateFrom || dateTo) {
      where.startDate = {};
      if (dateFrom) where.startDate.gte = this.normalizeDate(dateFrom);
      if (dateTo) where.startDate.lte = this.normalizeDate(dateTo);
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { location: { contains: search, mode: 'insensitive' } },
      ];
    }

    // RBAC audience filter
    const roleName = currentUser.role?.name;
    const allowedAudiences: TargetAudience[] = ['ALL'];

    if (roleName === 'ADMIN') {
      allowedAudiences.push(
        'ADMIN',
        'TEACHER',
        'STUDENT',
        'PARENT',
        'SPECIFIC_CLASS',
      );
    } else if (roleName === 'TEACHER') {
      allowedAudiences.push('TEACHER');
    } else if (roleName === 'STUDENT') {
      allowedAudiences.push('STUDENT');
    } else if (roleName === 'PARENT') {
      allowedAudiences.push('PARENT');
    }

    if (targetAudience) {
      if (allowedAudiences.includes(targetAudience)) {
        where.targetAudience = targetAudience;
      } else {
        throw new ForbiddenException(
          `Access denied: You do not have permissions to query target audience "${targetAudience}".`,
        );
      }
    } else {
      where.targetAudience = { in: allowedAudiences };
    }

    const orderBy: any = {};
    if (sortBy) {
      orderBy[sortBy] = sortOrder || 'asc';
    } else {
      orderBy.startDate = 'asc';
    }

    const [items, total] = await Promise.all([
      this.prisma.calendarEvent.findMany({
        where,
        skip,
        take: limit,
        orderBy,
      }),
      this.prisma.calendarEvent.count({ where }),
    ]);

    return {
      items,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: number, currentUser: any) {
    const item = await this.prisma.calendarEvent.findUnique({
      where: { id },
    });

    if (!item || item.deletedAt) {
      throw new NotFoundException(`Calendar event with ID ${id} not found.`);
    }

    // RBAC targetAudience check
    const roleName = currentUser.role?.name;
    if (roleName !== 'ADMIN') {
      const allowed = ['ALL'];
      if (roleName === 'TEACHER') allowed.push('TEACHER');
      if (roleName === 'STUDENT') allowed.push('STUDENT');
      if (roleName === 'PARENT') allowed.push('PARENT');

      if (!allowed.includes(item.targetAudience)) {
        throw new ForbiddenException(
          'Access denied: You do not belong to the target audience for this event.',
        );
      }
    }

    return item;
  }

  async update(id: number, dto: UpdateCalendarEventDto, userId: number) {
    const item = await this.prisma.calendarEvent.findFirst({
      where: { id, deletedAt: null },
    });
    if (!item) {
      throw new NotFoundException(`Calendar event with ID ${id} not found.`);
    }

    const data: any = { ...dto };
    if (dto.startDate) data.startDate = this.normalizeDate(dto.startDate);
    if (dto.endDate) data.endDate = this.normalizeDate(dto.endDate);

    if (data.startDate && data.endDate && data.startDate > data.endDate) {
      throw new BadRequestException('Start date cannot be after end date.');
    }

    return this.prisma.calendarEvent.update({
      where: { id },
      data,
    });
  }

  async remove(id: number, userId: number) {
    const item = await this.prisma.calendarEvent.findFirst({
      where: { id, deletedAt: null },
    });
    if (!item) {
      throw new NotFoundException(`Calendar event with ID ${id} not found.`);
    }

    return this.prisma.calendarEvent.update({
      where: { id },
      data: {
        deletedAt: new Date(),
      },
    });
  }

  // Dashboard calculations
  async getDashboard(currentUser: any) {
    const now = new Date();
    const startOfToday = new Date();
    startOfToday.setUTCHours(0, 0, 0, 0);

    const days = [
      'SUNDAY',
      'MONDAY',
      'TUESDAY',
      'WEDNESDAY',
      'THURSDAY',
      'FRIDAY',
      'SATURDAY',
    ];
    const todayDay = days[now.getDay()] as DayOfWeek;

    // 1. Fetch Today's Classes based on user type
    let todayClasses: any[] = [];
    const roleName = currentUser.role?.name;

    if (roleName === 'STUDENT') {
      const student = await this.prisma.studentProfile.findUnique({
        where: { userId: currentUser.id },
      });
      if (student) {
        todayClasses = await this.prisma.timetable.findMany({
          where: {
            classId: student.classId,
            sectionId: student.sectionId,
            dayOfWeek: todayDay,
            isActive: true,
            deletedAt: null,
          },
          include: {
            class: true,
            section: true,
            subject: true,
            teacher: { include: { user: true } },
          },
        });
      }
    } else if (roleName === 'TEACHER') {
      const teacher = await this.prisma.teacherProfile.findUnique({
        where: { userId: currentUser.id },
      });
      if (teacher) {
        todayClasses = await this.prisma.timetable.findMany({
          where: {
            teacherId: teacher.id,
            dayOfWeek: todayDay,
            isActive: true,
            deletedAt: null,
          },
          include: {
            class: true,
            section: true,
            subject: true,
            teacher: { include: { user: true } },
          },
        });
      }
    } else if (roleName === 'PARENT') {
      const parent = await this.prisma.parentProfile.findUnique({
        where: { userId: currentUser.id },
      });
      if (parent) {
        const connections = await this.prisma.parentStudent.findMany({
          where: { parentId: parent.id },
        });
        const linkedStudentIds = connections.map((c) => c.studentId);
        const children = await this.prisma.studentProfile.findMany({
          where: { id: { in: linkedStudentIds } },
        });
        const sectionIds = children.map((ch) => ch.sectionId);

        todayClasses = await this.prisma.timetable.findMany({
          where: {
            sectionId: { in: sectionIds },
            dayOfWeek: todayDay,
            isActive: true,
            deletedAt: null,
          },
          include: {
            class: true,
            section: true,
            subject: true,
            teacher: { include: { user: true } },
          },
        });
      }
    } else if (roleName === 'ADMIN') {
      todayClasses = await this.prisma.timetable.findMany({
        where: {
          dayOfWeek: todayDay,
          isActive: true,
          deletedAt: null,
        },
        include: {
          class: true,
          section: true,
          subject: true,
          teacher: { include: { user: true } },
        },
        take: 10,
      });
    }

    // 2. Fetch Upcoming Holidays (national + recurring)
    const upcomingHolidays = await this.prisma.holiday.findMany({
      where: {
        holidayDate: { gte: startOfToday },
      },
      orderBy: { holidayDate: 'asc' },
      take: 5,
    });

    // 3. Fetch Upcoming Events
    const allowedAudiences: TargetAudience[] = ['ALL'];
    if (roleName === 'ADMIN') {
      allowedAudiences.push(
        'ADMIN',
        'TEACHER',
        'STUDENT',
        'PARENT',
        'SPECIFIC_CLASS',
      );
    } else if (roleName === 'TEACHER') {
      allowedAudiences.push('TEACHER');
    } else if (roleName === 'STUDENT') {
      allowedAudiences.push('STUDENT');
    } else if (roleName === 'PARENT') {
      allowedAudiences.push('PARENT');
    }

    const upcomingEvents = await this.prisma.calendarEvent.findMany({
      where: {
        startDate: { gte: now },
        deletedAt: null,
        targetAudience: { in: allowedAudiences },
      },
      orderBy: { startDate: 'asc' },
      take: 5,
    });

    // Teacher Summary Load
    let teacherSummary = null;
    if (roleName === 'TEACHER') {
      const teacher = await this.prisma.teacherProfile.findUnique({
        where: { userId: currentUser.id },
      });
      if (teacher) {
        const slotsCount = await this.prisma.timetable.count({
          where: { teacherId: teacher.id, deletedAt: null, isActive: true },
        });
        teacherSummary = {
          totalWeeklyTeachingSlots: slotsCount,
        };
      }
    }

    const formattedClasses = todayClasses.map((item) => ({
      id: item.id,
      classroom: item.classroom,
      startTime: item.startTime,
      endTime: item.endTime,
      className: item.class?.name || null,
      sectionName: item.section?.name || null,
      subjectName: item.subject?.name || null,
      subjectCode: item.subject?.code || null,
      teacherName: item.teacher
        ? `${item.teacher.user.firstName} ${item.teacher.user.lastName}`
        : null,
    }));

    return {
      todayClasses: formattedClasses,
      upcomingHolidays: upcomingHolidays.map((h) => ({
        id: h.id,
        title: h.title,
        description: h.description,
        holidayDate: h.holidayDate.toISOString().split('T')[0],
        isRecurring: h.isRecurring,
      })),
      upcomingEvents: upcomingEvents.map((ev) => ({
        id: ev.id,
        title: ev.title,
        description: ev.description,
        eventType: ev.eventType,
        startDate: ev.startDate.toISOString(),
        endDate: ev.endDate.toISOString(),
        location: ev.location,
        isAllDay: ev.isAllDay,
      })),
      teacherSummary,
    };
  }
}
