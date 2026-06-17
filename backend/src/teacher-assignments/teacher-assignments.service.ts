import { Injectable, NotFoundException, ConflictException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAssignmentDto } from './dto/create-assignment.dto';
import { UpdateAssignmentDto } from './dto/update-assignment.dto';
import { BaseQueryDto } from '../common/dto/query.dto';

@Injectable()
export class TeacherAssignmentsService {
  constructor(private prisma: PrismaService) {}

  private async validateReferences(teacherId: number, subjectId: number, classId: number, sectionId: number) {
    const [teacher, subject, classRecord, section] = await Promise.all([
      this.prisma.teacherProfile.findFirst({ where: { id: teacherId, deletedAt: null } }),
      this.prisma.subject.findFirst({ where: { id: subjectId, deletedAt: null } }),
      this.prisma.class.findFirst({ where: { id: classId, deletedAt: null } }),
      this.prisma.section.findFirst({ where: { id: sectionId, deletedAt: null } }),
    ]);

    if (!teacher) throw new NotFoundException(`Teacher with ID ${teacherId} not found.`);
    if (!subject) throw new NotFoundException(`Subject with ID ${subjectId} not found.`);
    if (!classRecord) throw new NotFoundException(`Class with ID ${classId} not found.`);
    if (!section) throw new NotFoundException(`Section with ID ${sectionId} not found.`);

    if (section.classId !== classId) {
      throw new BadRequestException(`Section with ID ${sectionId} does not belong to Class with ID ${classId}.`);
    }
  }

  async create(createAssignmentDto: CreateAssignmentDto) {
    const { teacherId, subjectId, classId, sectionId, academicYear } = createAssignmentDto;

    await this.validateReferences(teacherId, subjectId, classId, sectionId);

    const existing = await this.prisma.teacherAssignment.findUnique({
      where: {
        teacherId_subjectId_classId_sectionId_academicYear: {
          teacherId,
          subjectId,
          classId,
          sectionId,
          academicYear,
        },
      },
    });

    if (existing && existing.deletedAt === null) {
      throw new ConflictException(
        `This teacher is already assigned to this subject, class, and section combination for academic year ${academicYear}.`
      );
    }

    return this.prisma.teacherAssignment.create({
      data: createAssignmentDto,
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
        { academicYear: { contains: search, mode: 'insensitive' } },
        {
          teacher: {
            user: {
              OR: [
                { firstName: { contains: search, mode: 'insensitive' } },
                { lastName: { contains: search, mode: 'insensitive' } },
              ],
            },
          },
        },
        { subject: { name: { contains: search, mode: 'insensitive' } } },
        { class: { name: { contains: search, mode: 'insensitive' } } },
        { section: { name: { contains: search, mode: 'insensitive' } } },
      ];
    }

    // RBAC: Teachers can only view their own assignments
    if (user.role && user.role.name === 'TEACHER') {
      const teacherProfile = await this.prisma.teacherProfile.findUnique({
        where: { userId: user.id },
      });
      if (!teacherProfile) {
        throw new ForbiddenException('Access denied: Teacher profile not found.');
      }
      where.teacherId = teacherProfile.id;
    }

    const orderBy: any = {};
    if (sortBy) {
      orderBy[sortBy] = sortOrder || 'asc';
    } else {
      orderBy.createdAt = 'desc';
    }

    const [items, total] = await Promise.all([
      this.prisma.teacherAssignment.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        include: {
          teacher: { include: { user: true } },
          subject: true,
          class: true,
          section: true,
        },
      }),
      this.prisma.teacherAssignment.count({ where }),
    ]);

    const data = items.map((a: any) => ({
      id: a.id,
      teacher: {
        id: a.teacher.id,
        employeeId: a.teacher.employeeId,
        firstName: a.teacher.user.firstName,
        lastName: a.teacher.user.lastName,
        email: a.teacher.user.email,
      },
      subject: {
        id: a.subject.id,
        name: a.subject.name,
        code: a.subject.code,
      },
      class: {
        id: a.class.id,
        name: a.class.name,
      },
      section: {
        id: a.section.id,
        name: a.section.name,
      },
      academicYear: a.academicYear,
      createdAt: a.createdAt,
      updatedAt: a.updatedAt,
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
    const assignment = await this.prisma.teacherAssignment.findFirst({
      where: { id, deletedAt: null },
      include: {
        teacher: { include: { user: true } },
        subject: true,
        class: true,
        section: true,
      },
    });

    if (!assignment) {
      throw new NotFoundException(`Assignment with ID ${id} not found.`);
    }

    // RBAC: Teachers check
    if (user.role && user.role.name === 'TEACHER') {
      const teacherProfile = await this.prisma.teacherProfile.findUnique({
        where: { userId: user.id },
      });
      if (!teacherProfile || assignment.teacherId !== teacherProfile.id) {
        throw new ForbiddenException('Access denied: You can only view your own assignments.');
      }
    }

    return {
      id: assignment.id,
      teacher: {
        id: assignment.teacher.id,
        employeeId: assignment.teacher.employeeId,
        firstName: assignment.teacher.user.firstName,
        lastName: assignment.teacher.user.lastName,
      },
      subject: {
        id: assignment.subject.id,
        name: assignment.subject.name,
        code: assignment.subject.code,
      },
      class: {
        id: assignment.class.id,
        name: assignment.class.name,
      },
      section: {
        id: assignment.section.id,
        name: assignment.section.name,
      },
      academicYear: assignment.academicYear,
      createdAt: assignment.createdAt,
      updatedAt: assignment.updatedAt,
    };
  }

  async update(id: number, updateAssignmentDto: UpdateAssignmentDto) {
    const assignment = await this.prisma.teacherAssignment.findFirst({
      where: { id, deletedAt: null },
    });
    if (!assignment) {
      throw new NotFoundException(`Assignment with ID ${id} not found.`);
    }

    const teacherId = updateAssignmentDto.teacherId || assignment.teacherId;
    const subjectId = updateAssignmentDto.subjectId || assignment.subjectId;
    const classId = updateAssignmentDto.classId || assignment.classId;
    const sectionId = updateAssignmentDto.sectionId || assignment.sectionId;
    const academicYear = updateAssignmentDto.academicYear || assignment.academicYear;

    await this.validateReferences(teacherId, subjectId, classId, sectionId);

    const existing = await this.prisma.teacherAssignment.findUnique({
      where: {
        teacherId_subjectId_classId_sectionId_academicYear: {
          teacherId,
          subjectId,
          classId,
          sectionId,
          academicYear,
        },
      },
    });

    if (existing && existing.id !== id && existing.deletedAt === null) {
      throw new ConflictException(
        `This teacher is already assigned to this subject, class, and section combination for academic year ${academicYear}.`
      );
    }

    return this.prisma.teacherAssignment.update({
      where: { id },
      data: updateAssignmentDto,
    });
  }

  async remove(id: number) {
    const assignment = await this.prisma.teacherAssignment.findFirst({
      where: { id, deletedAt: null },
    });
    if (!assignment) {
      throw new NotFoundException(`Assignment with ID ${id} not found.`);
    }

    await this.prisma.teacherAssignment.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
    return { id, deleted: true };
  }
}
