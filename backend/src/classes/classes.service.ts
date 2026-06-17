import { Injectable, NotFoundException, ConflictException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateClassDto } from './dto/create-class.dto';
import { UpdateClassDto } from './dto/update-class.dto';
import { BaseQueryDto } from '../common/dto/query.dto';

@Injectable()
export class ClassesService {
  constructor(private prisma: PrismaService) {}

  async create(createClassDto: CreateClassDto) {
    const { name, description, capacity, status, section, classTeacherId } = createClassDto;

    const existing = await this.prisma.class.findUnique({
      where: { name },
    });
    if (existing) {
      throw new ConflictException('Class name already exists.');
    }

    const isActive = status === 'Inactive' ? false : true;

    return this.prisma.$transaction(async (tx) => {
      const classRecord = await tx.class.create({
        data: {
          name,
          description,
          capacity,
          isActive,
        },
      });

      if (section) {
        let teacherId: number | null = null;
        if (classTeacherId) {
          const parsed = typeof classTeacherId === 'string' ? parseInt(classTeacherId, 10) : classTeacherId;
          if (!isNaN(parsed)) {
            teacherId = parsed;
          }
        }

        await tx.section.create({
          data: {
            name: section,
            classId: classRecord.id,
            classTeacherId: teacherId,
          },
        });
      }

      // Return the created class details mapped similarly to findOne
      const finalClass = await tx.class.findUnique({
        where: { id: classRecord.id },
        include: {
          sections: {
            where: { deletedAt: null },
          },
          _count: {
            select: {
              students: { where: { deletedAt: null } },
            },
          },
        },
      });

      if (!finalClass) {
        throw new NotFoundException(`Class with ID ${classRecord.id} not found.`);
      }

      const finalSection = finalClass.sections && finalClass.sections.length > 0 ? finalClass.sections[0] : null;

      return {
        id: finalClass.id,
        uuid: finalClass.uuid,
        name: finalClass.name,
        description: finalClass.description,
        capacity: finalClass.capacity,
        status: finalClass.isActive ? 'Active' : 'Inactive',
        section: finalSection ? finalSection.name : '',
        classTeacherId: finalSection && finalSection.classTeacherId ? String(finalSection.classTeacherId) : '',
        createdAt: finalClass.createdAt,
        updatedAt: finalClass.updatedAt,
        studentCount: finalClass._count.students,
      };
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

    // RBAC: Teachers can only view classes they are assigned to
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
      this.prisma.class.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        include: {
          sections: {
            where: { deletedAt: null },
          },
          _count: {
            select: {
              students: { where: { deletedAt: null } },
            },
          },
        },
      }),
      this.prisma.class.count({ where }),
    ]);

    const data = items.map((c: any) => {
      const firstSection = c.sections && c.sections.length > 0 ? c.sections[0] : null;
      return {
        id: c.id,
        uuid: c.uuid,
        name: c.name,
        description: c.description,
        capacity: c.capacity,
        status: c.isActive ? 'Active' : 'Inactive',
        section: firstSection ? firstSection.name : '',
        classTeacherId: firstSection && firstSection.classTeacherId ? String(firstSection.classTeacherId) : '',
        createdAt: c.createdAt,
        updatedAt: c.updatedAt,
        studentCount: c._count.students,
      };
    });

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

    // RBAC: Teachers can only view classes they are assigned to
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

    const classRecord = await this.prisma.class.findFirst({
      where,
      include: {
        sections: {
          where: { deletedAt: null },
          include: {
            classTeacher: true,
          },
        },
        _count: {
          select: {
            students: { where: { deletedAt: null } },
          },
        },
      },
    });

    if (!classRecord) {
      throw new NotFoundException(`Class with ID ${id} not found.`);
    }

    const firstSection = classRecord.sections && classRecord.sections.length > 0 ? classRecord.sections[0] : null;

    return {
      id: classRecord.id,
      uuid: classRecord.uuid,
      name: classRecord.name,
      description: classRecord.description,
      capacity: classRecord.capacity,
      status: classRecord.isActive ? 'Active' : 'Inactive',
      section: firstSection ? firstSection.name : '',
      classTeacherId: firstSection && firstSection.classTeacherId ? String(firstSection.classTeacherId) : '',
      createdAt: classRecord.createdAt,
      updatedAt: classRecord.updatedAt,
      sections: classRecord.sections,
      studentCount: classRecord._count.students,
    };
  }

  async update(id: number, updateClassDto: UpdateClassDto) {
    const { name, description, capacity, status, section, classTeacherId } = updateClassDto;

    // Basic exist check (for admin)
    const classRecord = await this.prisma.class.findFirst({
      where: { id, deletedAt: null },
      include: {
        sections: {
          where: { deletedAt: null },
        },
      },
    });
    if (!classRecord) {
      throw new NotFoundException(`Class with ID ${id} not found.`);
    }

    if (name) {
      const existing = await this.prisma.class.findUnique({
        where: { name },
      });
      if (existing && existing.id !== id) {
        throw new ConflictException('Class name already exists.');
      }
    }

    const isActive = status !== undefined 
      ? (status === 'Inactive' ? false : true)
      : undefined;

    return this.prisma.$transaction(async (tx) => {
      // Update Class fields
      await tx.class.update({
        where: { id },
        data: {
          ...(name && { name }),
          ...(description !== undefined && { description }),
          ...(capacity !== undefined && { capacity }),
          ...(isActive !== undefined && { isActive }),
        },
      });

      // Update Section
      let teacherId: number | null = null;
      if (classTeacherId !== undefined) {
        if (classTeacherId === '' || classTeacherId === null) {
          teacherId = null;
        } else {
          const parsed = typeof classTeacherId === 'string' ? parseInt(classTeacherId, 10) : classTeacherId;
          if (!isNaN(parsed)) {
            teacherId = parsed;
          }
        }
      }

      const firstSection = classRecord.sections && classRecord.sections.length > 0 ? classRecord.sections[0] : null;

      if (firstSection) {
        await tx.section.update({
          where: { id: firstSection.id },
          data: {
            ...(section && { name: section }),
            ...(classTeacherId !== undefined && { classTeacherId: teacherId }),
          },
        });
      } else if (section) {
        // Create if section didn't exist
        await tx.section.create({
          data: {
            name: section,
            classId: id,
            classTeacherId: teacherId,
          },
        });
      }

      // Read updated state to return it in the format matching findOne
      const finalClass = await tx.class.findUnique({
        where: { id },
        include: {
          sections: {
            where: { deletedAt: null },
          },
          _count: {
            select: {
              students: { where: { deletedAt: null } },
            },
          },
        },
      });

      if (!finalClass) {
        throw new NotFoundException(`Class with ID ${id} not found.`);
      }

      const finalSection = finalClass.sections && finalClass.sections.length > 0 ? finalClass.sections[0] : null;

      return {
        id: finalClass.id,
        uuid: finalClass.uuid,
        name: finalClass.name,
        description: finalClass.description,
        capacity: finalClass.capacity,
        status: finalClass.isActive ? 'Active' : 'Inactive',
        section: finalSection ? finalSection.name : '',
        classTeacherId: finalSection && finalSection.classTeacherId ? String(finalSection.classTeacherId) : '',
        createdAt: finalClass.createdAt,
        updatedAt: finalClass.updatedAt,
        studentCount: finalClass._count.students,
      };
    });
  }

  async remove(id: number) {
    const classRecord = await this.prisma.class.findFirst({
      where: { id, deletedAt: null },
    });
    if (!classRecord) {
      throw new NotFoundException(`Class with ID ${id} not found.`);
    }

    await this.prisma.class.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
    return { id, deleted: true };
  }
}
