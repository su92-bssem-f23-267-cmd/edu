import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateExamScheduleDto } from './dto/create-exam-schedule.dto';
import { UpdateExamScheduleDto } from './dto/update-exam-schedule.dto';
import { ExamScheduleQueryDto } from './dto/exam-schedule-query.dto';

@Injectable()
export class ExamSchedulesService {
  constructor(private readonly prisma: PrismaService) {}

  private normalizeDate(dateStr: string): Date {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) {
      throw new BadRequestException(`Invalid date format: ${dateStr}`);
    }
    return date;
  }

  async validateSchedule(dto: any, excludeId?: number) {
    const { examId, classId, sectionId, subjectId, examDate, startTime, endTime, maxMarks, passingMarks } = dto;

    if (startTime >= endTime) {
      throw new BadRequestException('Start time must be strictly earlier than end time.');
    }

    if (maxMarks !== undefined && passingMarks !== undefined && passingMarks > maxMarks) {
      throw new BadRequestException('Passing marks cannot exceed maximum marks.');
    }

    // Check Exam exists
    const exam = await this.prisma.exam.findFirst({
      where: { id: examId, deletedAt: null },
    });
    if (!exam) {
      throw new BadRequestException(`Exam with ID ${examId} does not exist.`);
    }

    // Check Class exists
    const cls = await this.prisma.class.findFirst({
      where: { id: classId, deletedAt: null },
    });
    if (!cls) {
      throw new BadRequestException(`Class with ID ${classId} does not exist.`);
    }

    // Check Section exists (if provided)
    if (sectionId) {
      const sec = await this.prisma.section.findFirst({
        where: { id: sectionId, classId, deletedAt: null },
      });
      if (!sec) {
        throw new BadRequestException(`Section with ID ${sectionId} does not exist or does not belong to Class ${classId}.`);
      }
    }

    // Check Subject exists
    const sub = await this.prisma.subject.findFirst({
      where: { id: subjectId, deletedAt: null },
    });
    if (!sub) {
      throw new BadRequestException(`Subject with ID ${subjectId} does not exist.`);
    }

    // Check Unique conflict: one schedule slot per exam + class + section + subject
    const uniqueConflict = await this.prisma.examSchedule.findFirst({
      where: {
        examId,
        classId,
        sectionId: sectionId || null,
        subjectId,
        deletedAt: null,
        id: excludeId ? { not: excludeId } : undefined,
      },
    });
    if (uniqueConflict) {
      throw new ConflictException('A schedule slot for this exam, class, section, and subject combination already exists.');
    }
  }

  async create(dto: CreateExamScheduleDto, userId: number) {
    await this.validateSchedule(dto);
    const examDate = this.normalizeDate(dto.examDate);

    return this.prisma.examSchedule.create({
      data: {
        examId: dto.examId,
        classId: dto.classId,
        sectionId: dto.sectionId || null,
        subjectId: dto.subjectId,
        examDate,
        startTime: dto.startTime,
        endTime: dto.endTime,
        classroom: dto.classroom,
        maxMarks: dto.maxMarks ?? 100,
        passingMarks: dto.passingMarks ?? 40,
        createdBy: userId,
      },
    });
  }

  async findAll(query: ExamScheduleQueryDto) {
    const {
      page = 1,
      limit = 10,
      search,
      sortBy,
      sortOrder,
      examId,
      classId,
      sectionId,
      subjectId,
    } = query;
    const skip = (page - 1) * limit;

    const where: any = { deletedAt: null };

    if (examId) where.examId = examId;
    if (classId) where.classId = classId;
    if (sectionId) where.sectionId = sectionId;
    if (subjectId) where.subjectId = subjectId;

    if (search) {
      where.OR = [
        { classroom: { contains: search, mode: 'insensitive' } },
        { exam: { name: { contains: search, mode: 'insensitive' } } },
        { subject: { name: { contains: search, mode: 'insensitive' } } },
      ];
    }

    const orderBy: any = {};
    if (sortBy) {
      orderBy[sortBy] = sortOrder || 'asc';
    } else {
      orderBy.examDate = 'asc';
    }

    const [items, total] = await Promise.all([
      this.prisma.examSchedule.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: {
          exam: true,
          class: true,
          section: true,
          subject: true,
        },
      }),
      this.prisma.examSchedule.count({ where }),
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

  async findOne(id: number) {
    const schedule = await this.prisma.examSchedule.findUnique({
      where: { id },
      include: {
        exam: true,
        class: true,
        section: true,
        subject: true,
      },
    });

    if (!schedule || schedule.deletedAt) {
      throw new NotFoundException(`Exam schedule with ID ${id} not found.`);
    }

    return schedule;
  }

  async update(id: number, dto: UpdateExamScheduleDto) {
    const existing = await this.prisma.examSchedule.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException(`Exam schedule with ID ${id} not found.`);
    }

    const merged = { ...existing, ...dto };
    await this.validateSchedule(merged, id);

    const data: any = { ...dto };
    if (dto.examDate) data.examDate = this.normalizeDate(dto.examDate);

    return this.prisma.examSchedule.update({
      where: { id },
      data,
    });
  }

  async remove(id: number) {
    const existing = await this.prisma.examSchedule.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException(`Exam schedule with ID ${id} not found.`);
    }

    return this.prisma.examSchedule.update({
      where: { id },
      data: {
        deletedAt: new Date(),
      },
    });
  }
}
