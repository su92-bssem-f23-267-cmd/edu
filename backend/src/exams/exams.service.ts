import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateExamDto } from './dto/create-exam.dto';
import { UpdateExamDto } from './dto/update-exam.dto';
import { ExamQueryDto } from './dto/exam-query.dto';
import { ExamStatus } from '@prisma/client';

@Injectable()
export class ExamsService {
  constructor(private readonly prisma: PrismaService) {}

  private normalizeDate(dateStr: string): Date {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) {
      throw new BadRequestException(`Invalid date format: ${dateStr}`);
    }
    return date;
  }

  async create(dto: CreateExamDto, userId: number) {
    const startDate = this.normalizeDate(dto.startDate);
    const endDate = this.normalizeDate(dto.endDate);

    if (startDate > endDate) {
      throw new BadRequestException('Start date cannot be after end date.');
    }

    return this.prisma.exam.create({
      data: {
        name: dto.name,
        term: dto.term,
        academicYear: dto.academicYear,
        description: dto.description,
        startDate,
        endDate,
        createdBy: userId,
      },
    });
  }

  async findAll(query: ExamQueryDto) {
    const {
      page = 1,
      limit = 10,
      search,
      sortBy,
      sortOrder,
      academicYear,
      status,
    } = query;
    const skip = (page - 1) * limit;

    const where: any = { deletedAt: null };

    if (academicYear) where.academicYear = academicYear;
    if (status) where.status = status;

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { term: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const orderBy: any = {};
    if (sortBy) {
      orderBy[sortBy] = sortOrder || 'asc';
    } else {
      orderBy.startDate = 'asc';
    }

    const [items, total] = await Promise.all([
      this.prisma.exam.findMany({
        where,
        skip,
        take: limit,
        orderBy,
      }),
      this.prisma.exam.count({ where }),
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
    const exam = await this.prisma.exam.findUnique({
      where: { id },
      include: {
        schedules: {
          where: { deletedAt: null },
          include: {
            class: true,
            section: true,
            subject: true,
          },
        },
      },
    });

    if (!exam || exam.deletedAt) {
      throw new NotFoundException(`Exam with ID ${id} not found.`);
    }

    return exam;
  }

  async update(id: number, dto: UpdateExamDto) {
    const exam = await this.prisma.exam.findFirst({
      where: { id, deletedAt: null },
    });
    if (!exam) {
      throw new NotFoundException(`Exam with ID ${id} not found.`);
    }

    const data: any = { ...dto };
    if (dto.startDate) data.startDate = this.normalizeDate(dto.startDate);
    if (dto.endDate) data.endDate = this.normalizeDate(dto.endDate);

    if (data.startDate && data.endDate && data.startDate > data.endDate) {
      throw new BadRequestException('Start date cannot be after end date.');
    }

    return this.prisma.exam.update({
      where: { id },
      data,
    });
  }

  async remove(id: number) {
    const exam = await this.prisma.exam.findFirst({
      where: { id, deletedAt: null },
    });
    if (!exam) {
      throw new NotFoundException(`Exam with ID ${id} not found.`);
    }

    // Soft delete
    return this.prisma.exam.update({
      where: { id },
      data: {
        deletedAt: new Date(),
      },
    });
  }

  async updateStatus(id: number, status: ExamStatus) {
    const exam = await this.prisma.exam.findFirst({
      where: { id, deletedAt: null },
    });
    if (!exam) {
      throw new NotFoundException(`Exam with ID ${id} not found.`);
    }

    return this.prisma.exam.update({
      where: { id },
      data: { status },
    });
  }
}
