import { Injectable, NotFoundException, ConflictException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSubjectDto } from './dto/create-subject.dto';
import { UpdateSubjectDto } from './dto/update-subject.dto';
import { BaseQueryDto } from '../common/dto/query.dto';

@Injectable()
export class SubjectsService {
  constructor(private prisma: PrismaService) {}

  async create(createSubjectDto: CreateSubjectDto) {
    const existingName = await this.prisma.subject.findUnique({
      where: { name: createSubjectDto.name },
    });
    if (existingName) {
      throw new ConflictException(`Subject name "${createSubjectDto.name}" already exists.`);
    }

    const existingCode = await this.prisma.subject.findUnique({
      where: { code: createSubjectDto.code },
    });
    if (existingCode) {
      throw new ConflictException(`Subject code "${createSubjectDto.code}" already exists.`);
    }

    return this.prisma.subject.create({
      data: createSubjectDto,
    });
  }

  async findAll(query: BaseQueryDto, user: any) {
    const { page = 1, limit = 10, search, sortBy, sortOrder } = query;
    const skip = (page - 1) * limit;

    const where: any = {
      deletedAt: null,
    };

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { code: { contains: search, mode: 'insensitive' } },
      ];
    }

    // RBAC: Teachers can only view subjects they are assigned to
    if (user.role && user.role.name === 'TEACHER') {
      const teacherProfile = await this.prisma.teacherProfile.findUnique({
        where: { userId: user.id },
      });
      if (!teacherProfile) {
        throw new ForbiddenException('Access denied: Teacher profile not found.');
      }
      where.assignments = {
        some: {
          teacherId: teacherProfile.id,
          deletedAt: null,
        },
      };
    }

    const orderBy: any = {};
    if (sortBy) {
      orderBy[sortBy] = sortOrder || 'asc';
    } else {
      orderBy.createdAt = 'desc';
    }

    const [items, total] = await Promise.all([
      this.prisma.subject.findMany({
        where,
        orderBy,
        skip,
        take: limit,
      }),
      this.prisma.subject.count({ where }),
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

  async findOne(id: number, user: any) {
    const where: any = { id, deletedAt: null };

    // RBAC: Teachers check
    if (user.role && user.role.name === 'TEACHER') {
      const teacherProfile = await this.prisma.teacherProfile.findUnique({
        where: { userId: user.id },
      });
      if (!teacherProfile) {
        throw new ForbiddenException('Access denied: Teacher profile not found.');
      }
      where.assignments = {
        some: {
          teacherId: teacherProfile.id,
          deletedAt: null,
        },
      };
    }

    const subject = await this.prisma.subject.findFirst({
      where,
    });

    if (!subject) {
      throw new NotFoundException(`Subject with ID ${id} not found.`);
    }

    return subject;
  }

  async update(id: number, updateSubjectDto: UpdateSubjectDto) {
    const subject = await this.prisma.subject.findFirst({
      where: { id, deletedAt: null },
    });
    if (!subject) {
      throw new NotFoundException(`Subject with ID ${id} not found.`);
    }

    if (updateSubjectDto.name) {
      const existingName = await this.prisma.subject.findUnique({
        where: { name: updateSubjectDto.name },
      });
      if (existingName && existingName.id !== id) {
        throw new ConflictException(`Subject name "${updateSubjectDto.name}" already exists.`);
      }
    }

    if (updateSubjectDto.code) {
      const existingCode = await this.prisma.subject.findUnique({
        where: { code: updateSubjectDto.code },
      });
      if (existingCode && existingCode.id !== id) {
        throw new ConflictException(`Subject code "${updateSubjectDto.code}" already exists.`);
      }
    }

    return this.prisma.subject.update({
      where: { id },
      data: updateSubjectDto,
    });
  }

  async remove(id: number) {
    const subject = await this.prisma.subject.findFirst({
      where: { id, deletedAt: null },
    });
    if (!subject) {
      throw new NotFoundException(`Subject with ID ${id} not found.`);
    }

    await this.prisma.subject.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
    return { id, deleted: true };
  }
}
