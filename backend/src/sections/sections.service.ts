import { Injectable, NotFoundException, ConflictException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSectionDto } from './dto/create-section.dto';
import { UpdateSectionDto } from './dto/update-section.dto';
import { BaseQueryDto } from '../common/dto/query.dto';

@Injectable()
export class SectionsService {
  constructor(private prisma: PrismaService) {}

  async create(createSectionDto: CreateSectionDto) {
    // Verify class exists
    const classRecord = await this.prisma.class.findFirst({
      where: { id: createSectionDto.classId, deletedAt: null },
    });
    if (!classRecord) {
      throw new NotFoundException(`Class with ID ${createSectionDto.classId} not found.`);
    }

    // Verify unique section name in this class
    const existing = await this.prisma.section.findUnique({
      where: {
        classId_name: {
          classId: createSectionDto.classId,
          name: createSectionDto.name,
        },
      },
    });
    if (existing) {
      throw new ConflictException(`Section name "${createSectionDto.name}" already exists in this class.`);
    }

    // Verify teacher exists if classTeacherId is provided
    if (createSectionDto.classTeacherId) {
      const teacher = await this.prisma.teacherProfile.findFirst({
        where: { id: createSectionDto.classTeacherId, deletedAt: null },
      });
      if (!teacher) {
        throw new NotFoundException(`Teacher with ID ${createSectionDto.classTeacherId} not found.`);
      }
    }

    return this.prisma.section.create({
      data: createSectionDto,
    });
  }

  async findAll(query: BaseQueryDto, user: any) {
    const { page = 1, limit = 10, search, sortBy, sortOrder } = query;
    const skip = (page - 1) * limit;

    const where: any = {
      deletedAt: null,
    };

    if (search) {
      where.name = {
        contains: search,
        mode: 'insensitive',
      };
    }

    // RBAC: Teachers can only view sections they are assigned to
    if (user.role && user.role.name === 'TEACHER') {
      const teacherProfile = await this.prisma.teacherProfile.findUnique({
        where: { userId: user.id },
      });
      if (!teacherProfile) {
        throw new ForbiddenException('Access denied: Teacher profile not found.');
      }
      where.OR = [
        { classTeacherId: teacherProfile.id },
        {
          assignments: {
            some: {
              teacherId: teacherProfile.id,
              deletedAt: null,
            },
          },
        },
      ];
    }

    const orderBy: any = {};
    if (sortBy) {
      orderBy[sortBy] = sortOrder || 'asc';
    } else {
      orderBy.createdAt = 'desc';
    }

    const [items, total] = await Promise.all([
      this.prisma.section.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        include: {
          class: true,
          classTeacher: {
            include: {
              user: true,
            },
          },
          _count: {
            select: {
              students: { where: { deletedAt: null } },
            },
          },
        },
      }),
      this.prisma.section.count({ where }),
    ]);

    const data = items.map((s: any) => ({
      id: s.id,
      uuid: s.uuid,
      name: s.name,
      classId: s.classId,
      className: s.class.name,
      isActive: s.isActive,
      createdAt: s.createdAt,
      updatedAt: s.updatedAt,
      studentCount: s._count.students,
      classTeacher: s.classTeacher
        ? {
            id: s.classTeacher.id,
            employeeId: s.classTeacher.employeeId,
            firstName: s.classTeacher.user.firstName,
            lastName: s.classTeacher.user.lastName,
          }
        : null,
    }));

    return {
      items: data,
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
      where.OR = [
        { classTeacherId: teacherProfile.id },
        {
          assignments: {
            some: {
              teacherId: teacherProfile.id,
              deletedAt: null,
            },
          },
        },
      ];
    }

    const section = await this.prisma.section.findFirst({
      where,
      include: {
        class: true,
        classTeacher: {
          include: {
            user: true,
          },
        },
        students: {
          where: { deletedAt: null },
          include: {
            user: true,
          },
        },
      },
    });

    if (!section) {
      throw new NotFoundException(`Section with ID ${id} not found.`);
    }

    return {
      id: section.id,
      uuid: section.uuid,
      name: section.name,
      classId: section.classId,
      className: section.class.name,
      classTeacher: section.classTeacher
        ? {
            id: section.classTeacher.id,
            employeeId: section.classTeacher.employeeId,
            firstName: section.classTeacher.user.firstName,
            lastName: section.classTeacher.user.lastName,
          }
        : null,
      students: section.students.map((st: any) => ({
        id: st.id,
        rollNumber: st.rollNumber,
        admissionNumber: st.admissionNumber,
        firstName: st.user.firstName,
        lastName: st.user.lastName,
      })),
      timetablePlaceholder: 'Placeholder: Timetable scheduling feature is not implemented in Phase 2.',
    };
  }

  async update(id: number, updateSectionDto: UpdateSectionDto) {
    const section = await this.prisma.section.findFirst({
      where: { id, deletedAt: null },
    });
    if (!section) {
      throw new NotFoundException(`Section with ID ${id} not found.`);
    }

    const classId = updateSectionDto.classId || section.classId;
    const name = updateSectionDto.name || section.name;

    if (updateSectionDto.classId) {
      const classRecord = await this.prisma.class.findFirst({
        where: { id: updateSectionDto.classId, deletedAt: null },
      });
      if (!classRecord) {
        throw new NotFoundException(`Class with ID ${updateSectionDto.classId} not found.`);
      }
    }

    if (updateSectionDto.name || updateSectionDto.classId) {
      const existing = await this.prisma.section.findUnique({
        where: {
          classId_name: {
            classId,
            name,
          },
        },
      });
      if (existing && existing.id !== id) {
        throw new ConflictException(`Section name "${name}" already exists in this class.`);
      }
    }

    if (updateSectionDto.classTeacherId) {
      const teacher = await this.prisma.teacherProfile.findFirst({
        where: { id: updateSectionDto.classTeacherId, deletedAt: null },
      });
      if (!teacher) {
        throw new NotFoundException(`Teacher with ID ${updateSectionDto.classTeacherId} not found.`);
      }
    }

    return this.prisma.section.update({
      where: { id },
      data: updateSectionDto,
    });
  }

  async remove(id: number) {
    const section = await this.prisma.section.findFirst({
      where: { id, deletedAt: null },
    });
    if (!section) {
      throw new NotFoundException(`Section with ID ${id} not found.`);
    }

    await this.prisma.section.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
    return { id, deleted: true };
  }
}
