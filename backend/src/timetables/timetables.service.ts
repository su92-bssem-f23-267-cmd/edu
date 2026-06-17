import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTimetableDto } from './dto/create-timetable.dto';
import { UpdateTimetableDto } from './dto/update-timetable.dto';
import { BulkCreateTimetableDto } from './dto/bulk-create-timetable.dto';
import { TimetableQueryDto } from './dto/timetable-query.dto';
import { DayOfWeek } from '@prisma/client';

@Injectable()
export class TimetablesService {
  constructor(private readonly prisma: PrismaService) {}

  async detectConflicts(tx: any, dto: CreateTimetableDto, excludeId?: number) {
    const {
      classId,
      sectionId,
      subjectId,
      teacherId,
      classroom,
      dayOfWeek,
      startTime,
      endTime,
      academicYear,
    } = dto;

    if (startTime >= endTime) {
      throw new BadRequestException('Start time must be strictly earlier than end time.');
    }

    // 1. Verify Teacher exists and user account is active
    const teacher = await tx.teacherProfile.findFirst({
      where: { id: teacherId, deletedAt: null, user: { isActive: true } },
    });
    if (!teacher) {
      throw new BadRequestException(
        `Teacher with ID ${teacherId} does not exist or is inactive.`,
      );
    }

    // 2. Verify Subject is active & exists
    const subject = await tx.subject.findFirst({
      where: { id: subjectId, isActive: true, deletedAt: null },
    });
    if (!subject) {
      throw new BadRequestException(
        `Subject with ID ${subjectId} does not exist or is inactive.`,
      );
    }

    // 3. Verify Class & Section
    const section = await tx.section.findFirst({
      where: { id: sectionId, classId, deletedAt: null, isActive: true },
    });
    if (!section) {
      throw new BadRequestException(
        `Section with ID ${sectionId} does not exist, is inactive, or is not in Class ${classId}.`,
      );
    }

    // 4. Base Overlap filter: S_existing < endTime and E_existing > startTime
    const baseWhere = {
      dayOfWeek,
      academicYear,
      deletedAt: null,
      isActive: true,
      startTime: { lt: endTime },
      endTime: { gt: startTime },
      id: excludeId ? { not: excludeId } : undefined,
    };

    // 5. Check Teacher schedule conflict (A teacher cannot teach two classes simultaneously)
    const teacherConflict = await tx.timetable.findFirst({
      where: { ...baseWhere, teacherId },
      include: { class: true, section: true },
    });
    if (teacherConflict) {
      throw new ConflictException(
        `Teacher schedule conflict: Teacher is already scheduled to teach "${teacherConflict.class.name} - ${teacherConflict.section.name}" at this time (${teacherConflict.startTime} - ${teacherConflict.endTime}) on ${dayOfWeek}.`,
      );
    }

    // 6. Check Section schedule conflict (A section cannot have two subjects simultaneously)
    const sectionConflict = await tx.timetable.findFirst({
      where: { ...baseWhere, sectionId },
      include: { subject: true },
    });
    if (sectionConflict) {
      throw new ConflictException(
        `Section schedule conflict: Section already has "${sectionConflict.subject.name}" scheduled at this time (${sectionConflict.startTime} - ${sectionConflict.endTime}) on ${dayOfWeek}.`,
      );
    }

    // 7. Check Classroom booking conflict (A classroom cannot be double-booked)
    const classroomConflict = await tx.timetable.findFirst({
      where: {
        ...baseWhere,
        classroom: { equals: classroom, mode: 'insensitive' },
      },
      include: { class: true, section: true },
    });
    if (classroomConflict) {
      throw new ConflictException(
        `Classroom conflict: Classroom "${classroom}" is already booked for "${classroomConflict.class.name} - ${classroomConflict.section.name}" at this time (${classroomConflict.startTime} - ${classroomConflict.endTime}) on ${dayOfWeek}.`,
      );
    }
  }

  async create(dto: CreateTimetableDto, userId: number) {
    await this.detectConflicts(this.prisma, dto);
    return this.prisma.timetable.create({
      data: {
        ...dto,
        createdBy: userId,
      },
    });
  }

  async bulkCreate(dto: BulkCreateTimetableDto, userId: number) {
    return this.prisma.$transaction(async (tx) => {
      const results: any[] = [];
      for (const slot of dto.slots) {
        await this.detectConflicts(tx, slot);
        const record = await tx.timetable.create({
          data: {
            ...slot,
            createdBy: userId,
          },
        });
        results.push(record);
      }
      return results;
    });
  }

  async findAll(query: TimetableQueryDto, currentUser: any) {
    const {
      page = 1,
      limit = 10,
      search,
      sortBy,
      sortOrder,
      classId,
      sectionId,
      teacherId,
      subjectId,
      dayOfWeek,
      academicYear,
      isActive,
    } = query;
    const skip = (page - 1) * limit;

    const where: any = { deletedAt: null };

    if (classId) where.classId = classId;
    if (sectionId) where.sectionId = sectionId;
    if (teacherId) where.teacherId = teacherId;
    if (subjectId) where.subjectId = subjectId;
    if (dayOfWeek) where.dayOfWeek = dayOfWeek;
    if (academicYear) where.academicYear = academicYear;
    if (isActive !== undefined) {
      where.isActive = isActive === 'true' || isActive === '1';
    }

    if (search) {
      where.OR = [
        { classroom: { contains: search, mode: 'insensitive' } },
        { class: { name: { contains: search, mode: 'insensitive' } } },
        { section: { name: { contains: search, mode: 'insensitive' } } },
        { subject: { name: { contains: search, mode: 'insensitive' } } },
      ];
    }

    // RBAC Filter settings
    const roleName = currentUser.role?.name;
    if (roleName === 'STUDENT') {
      const student = await this.prisma.studentProfile.findUnique({
        where: { userId: currentUser.id },
      });
      if (!student) {
        throw new ForbiddenException('Access denied: Student profile not found.');
      }
      where.classId = student.classId;
      where.sectionId = student.sectionId;
    } else if (roleName === 'PARENT') {
      const parent = await this.prisma.parentProfile.findUnique({
        where: { userId: currentUser.id },
      });
      if (!parent) {
        throw new ForbiddenException('Access denied: Parent profile not found.');
      }
      const connections = await this.prisma.parentStudent.findMany({
        where: { parentId: parent.id },
      });
      const studentProfiles = await this.prisma.studentProfile.findMany({
        where: { id: { in: connections.map((c) => c.studentId) } },
      });
      const sectionIds = studentProfiles.map((s) => s.sectionId);
      where.sectionId = { in: sectionIds };
    } else if (roleName === 'TEACHER') {
      const teacher = await this.prisma.teacherProfile.findUnique({
        where: { userId: currentUser.id },
      });
      if (!teacher) {
        throw new ForbiddenException('Access denied: Teacher profile not found.');
      }
      // For general query, limit teachers to view their own timetables or their assigned sections
      where.OR = [
        { teacherId: teacher.id },
        {
          section: {
            OR: [
              { classTeacherId: teacher.id },
              {
                assignments: {
                  some: { teacherId: teacher.id, deletedAt: null },
                },
              },
            ],
          },
        },
      ];
    }

    const orderBy: any = {};
    if (sortBy) {
      orderBy[sortBy] = sortOrder || 'asc';
    } else {
      orderBy.startTime = 'asc';
    }

    const [items, total] = await Promise.all([
      this.prisma.timetable.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: {
          class: true,
          section: true,
          subject: true,
          teacher: {
            include: {
              user: true,
            },
          },
        },
      }),
      this.prisma.timetable.count({ where }),
    ]);

    const formatted = items.map((item) => ({
      id: item.id,
      uuid: item.uuid,
      classId: item.classId,
      className: item.class.name,
      sectionId: item.sectionId,
      sectionName: item.section.name,
      subjectId: item.subjectId,
      subjectName: item.subject.name,
      subjectCode: item.subject.code,
      teacherId: item.teacherId,
      teacherName: `${item.teacher.user.firstName} ${item.teacher.user.lastName}`,
      classroom: item.classroom,
      dayOfWeek: item.dayOfWeek,
      startTime: item.startTime,
      endTime: item.endTime,
      academicYear: item.academicYear,
      isActive: item.isActive,
    }));

    return {
      items: formatted,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: number, currentUser: any) {
    const item = await this.prisma.timetable.findUnique({
      where: { id },
      include: {
        class: true,
        section: true,
        subject: true,
        teacher: {
          include: {
            user: true,
          },
        },
      },
    });

    if (!item || item.deletedAt) {
      throw new NotFoundException(`Timetable record with ID ${id} not found.`);
    }

    // RBAC validation
    const roleName = currentUser.role?.name;
    if (roleName === 'STUDENT') {
      const student = await this.prisma.studentProfile.findUnique({
        where: { userId: currentUser.id },
      });
      if (!student) {
        throw new ForbiddenException('Access denied: Student profile not found.');
      }
      if (item.sectionId !== student.sectionId) {
        throw new ForbiddenException(
          'Access denied: You can only view your own class timetables.',
        );
      }
    } else if (roleName === 'PARENT') {
      const parent = await this.prisma.parentProfile.findUnique({
        where: { userId: currentUser.id },
      });
      if (!parent) {
        throw new ForbiddenException('Access denied: Parent profile not found.');
      }
      const isLinked = await this.prisma.parentStudent.findFirst({
        where: {
          parentId: parent.id,
          student: { sectionId: item.sectionId },
        },
      });
      if (!isLinked) {
        throw new ForbiddenException(
          "Access denied: This schedule does not belong to your children's classes.",
        );
      }
    } else if (roleName === 'TEACHER') {
      const teacher = await this.prisma.teacherProfile.findUnique({
        where: { userId: currentUser.id },
      });
      if (!teacher) {
        throw new ForbiddenException('Access denied: Teacher profile not found.');
      }
      const isClassTeacher = item.section.classTeacherId === teacher.id;
      const isAssigned = await this.prisma.teacherAssignment.findFirst({
        where: {
          teacherId: teacher.id,
          classId: item.classId,
          sectionId: item.sectionId,
          deletedAt: null,
        },
      });
      if (item.teacherId !== teacher.id && !isClassTeacher && !isAssigned) {
        throw new ForbiddenException(
          'Access denied: You are not assigned to this class or teacher schedule.',
        );
      }
    }

    return {
      id: item.id,
      uuid: item.uuid,
      classId: item.classId,
      className: item.class.name,
      sectionId: item.sectionId,
      sectionName: item.section.name,
      subjectId: item.subjectId,
      subjectName: item.subject.name,
      subjectCode: item.subject.code,
      teacherId: item.teacherId,
      teacherName: `${item.teacher.user.firstName} ${item.teacher.user.lastName}`,
      classroom: item.classroom,
      dayOfWeek: item.dayOfWeek,
      startTime: item.startTime,
      endTime: item.endTime,
      academicYear: item.academicYear,
      isActive: item.isActive,
    };
  }

  async update(id: number, dto: UpdateTimetableDto, userId: number) {
    const existing = await this.prisma.timetable.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException(`Timetable record with ID ${id} not found.`);
    }

    const merged = { ...existing, ...dto } as any;
    await this.detectConflicts(this.prisma, merged, id);

    return this.prisma.timetable.update({
      where: { id },
      data: {
        ...dto,
        updatedBy: userId,
      },
    });
  }

  async remove(id: number, userId: number) {
    const record = await this.prisma.timetable.findFirst({
      where: { id, deletedAt: null },
    });
    if (!record) {
      throw new NotFoundException(`Timetable record with ID ${id} not found.`);
    }

    return this.prisma.timetable.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        updatedBy: userId,
      },
    });
  }

  async updateStatus(id: number, isActive: boolean, userId: number) {
    const record = await this.prisma.timetable.findFirst({
      where: { id, deletedAt: null },
    });
    if (!record) {
      throw new NotFoundException(`Timetable record with ID ${id} not found.`);
    }

    return this.prisma.timetable.update({
      where: { id },
      data: {
        isActive,
        updatedBy: userId,
      },
    });
  }

  // Helpers for consolidated views
  async formatWeeklySchedule(records: any[]) {
    const days: Record<DayOfWeek, any[]> = {
      MONDAY: [],
      TUESDAY: [],
      WEDNESDAY: [],
      THURSDAY: [],
      FRIDAY: [],
      SATURDAY: [],
      SUNDAY: [],
    };

    records.forEach((rec) => {
      days[rec.dayOfWeek as DayOfWeek].push({
        id: rec.id,
        subjectName: rec.subject.name,
        subjectCode: rec.subject.code,
        teacherName: `${rec.teacher.user.firstName} ${rec.teacher.user.lastName}`,
        classroom: rec.classroom,
        startTime: rec.startTime,
        endTime: rec.endTime,
        className: rec.class.name,
        sectionName: rec.section.name,
      });
    });

    // Sort slots of each day by startTime
    for (const d of Object.keys(days)) {
      days[d as DayOfWeek].sort((a, b) => a.startTime.localeCompare(b.startTime));
    }

    return days;
  }
}
