import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EventEmitterService } from '../common/events/event-emitter.service';
import { CreateLeaveRequestDto } from './dto/create-leave-request.dto';
import { LeaveRequestQueryDto } from './dto/leave-request-query.dto';

@Injectable()
export class LeaveRequestsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly eventEmitter: EventEmitterService,
  ) {}

  private normalizeDate(dateStr: string): Date {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) {
      throw new BadRequestException(`Invalid date format: ${dateStr}`);
    }
    date.setUTCHours(0, 0, 0, 0);
    return date;
  }

  async create(dto: CreateLeaveRequestDto, currentUser: any) {
    const startDate = this.normalizeDate(dto.startDate);
    const endDate = this.normalizeDate(dto.endDate);

    if (startDate > endDate) {
      throw new BadRequestException('Start date cannot be after end date.');
    }

    let studentId: number | null = null;
    let teacherId: number | null = null;

    const roleName = currentUser.role?.name;

    if (roleName === 'STUDENT') {
      const student = await this.prisma.studentProfile.findUnique({
        where: { userId: currentUser.id },
      });
      if (!student) {
        throw new ForbiddenException(
          'Access denied: Student profile not found for current user.',
        );
      }
      studentId = student.id;
    } else if (roleName === 'TEACHER') {
      const teacher = await this.prisma.teacherProfile.findUnique({
        where: { userId: currentUser.id },
      });
      if (!teacher) {
        throw new ForbiddenException(
          'Access denied: Teacher profile not found for current user.',
        );
      }
      teacherId = teacher.id;
    } else if (roleName === 'PARENT') {
      if (!dto.studentId) {
        throw new BadRequestException(
          'studentId is required when a Parent submits a leave request.',
        );
      }
      const parent = await this.prisma.parentProfile.findUnique({
        where: { userId: currentUser.id },
      });
      if (!parent) {
        throw new ForbiddenException(
          'Access denied: Parent profile not found for current user.',
        );
      }

      // Check linkage
      const isLinked = await this.prisma.parentStudent.findUnique({
        where: {
          parentId_studentId: {
            parentId: parent.id,
            studentId: dto.studentId,
          },
        },
      });
      if (!isLinked) {
        throw new ForbiddenException(
          'Access denied: Student is not linked to your parent account.',
        );
      }
      studentId = dto.studentId;
    } else if (roleName === 'ADMIN') {
      // Admin can explicitly set either studentId or teacherId
      if (dto.studentId) {
        studentId = dto.studentId;
      } else {
        // Look up if they wanted a teacher
        // (For administrative requests we can allow stubs or require one of them)
      }
    } else {
      throw new ForbiddenException('Access denied: Insufficient privileges.');
    }

    const record = await this.prisma.leaveRequest.create({
      data: {
        requesterUserId: currentUser.id,
        studentId,
        teacherId,
        leaveType: dto.leaveType,
        startDate,
        endDate,
        reason: dto.reason,
        supportingDocument: dto.supportingDocument,
        emergencyContact: dto.emergencyContact,
        status: 'PENDING',
      },
    });

    this.eventEmitter.emit('leave.submitted', {
      leaveRequestId: record.id,
      requesterUserId: currentUser.id,
      type: dto.leaveType,
      startDate: dto.startDate,
      endDate: dto.endDate,
    });

    return record;
  }

  async findAll(query: LeaveRequestQueryDto, currentUser: any) {
    const {
      page = 1,
      limit = 10,
      search,
      sortBy,
      sortOrder,
      leaveType,
      status,
      studentId,
      teacherId,
      dateFrom,
      dateTo,
    } = query;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (leaveType) where.leaveType = leaveType;
    if (status) where.status = status;
    if (studentId) where.studentId = studentId;
    if (teacherId) where.teacherId = teacherId;

    if (dateFrom || dateTo) {
      where.startDate = {};
      if (dateFrom) {
        where.startDate.gte = this.normalizeDate(dateFrom);
      }
      if (dateTo) {
        where.startDate.lte = this.normalizeDate(dateTo);
      }
    }

    if (search) {
      where.OR = [
        { reason: { contains: search, mode: 'insensitive' } },
        {
          requesterUser: {
            OR: [
              { firstName: { contains: search, mode: 'insensitive' } },
              { lastName: { contains: search, mode: 'insensitive' } },
            ],
          },
        },
      ];
    }

    // RBAC Filtration
    const roleName = currentUser.role?.name;
    if (roleName === 'STUDENT') {
      const student = await this.prisma.studentProfile.findUnique({
        where: { userId: currentUser.id },
      });
      if (!student) {
        throw new ForbiddenException('Access denied: Student profile not found.');
      }
      where.studentId = student.id;
    } else if (roleName === 'TEACHER') {
      const teacher = await this.prisma.teacherProfile.findUnique({
        where: { userId: currentUser.id },
      });
      if (!teacher) {
        throw new ForbiddenException('Access denied: Teacher profile not found.');
      }
      where.teacherId = teacher.id;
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
      const linkedStudentIds = connections.map((c) => c.studentId);
      where.studentId = { in: linkedStudentIds };
    }

    const orderBy: any = {};
    if (sortBy) {
      orderBy[sortBy] = sortOrder || 'asc';
    } else {
      orderBy.createdAt = 'desc';
    }

    const [items, total] = await Promise.all([
      this.prisma.leaveRequest.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: {
          requesterUser: true,
          student: {
            include: {
              user: true,
              class: true,
              section: true,
            },
          },
          teacher: {
            include: {
              user: true,
            },
          },
        },
      }),
      this.prisma.leaveRequest.count({ where }),
    ]);

    const formatted = items.map((item) => ({
      id: item.id,
      uuid: item.uuid,
      requesterUserId: item.requesterUserId,
      requesterName: `${item.requesterUser.firstName} ${item.requesterUser.lastName}`,
      studentId: item.studentId,
      studentName: item.student
        ? `${item.student.user.firstName} ${item.student.user.lastName}`
        : null,
      classSectionName: item.student
        ? `${item.student.class.name} - ${item.student.section.name}`
        : null,
      teacherId: item.teacherId,
      teacherName: item.teacher
        ? `${item.teacher.user.firstName} ${item.teacher.user.lastName}`
        : null,
      leaveType: item.leaveType,
      startDate: item.startDate.toISOString().split('T')[0],
      endDate: item.endDate.toISOString().split('T')[0],
      reason: item.reason,
      supportingDocument: item.supportingDocument,
      emergencyContact: item.emergencyContact,
      status: item.status,
      reviewedBy: item.reviewedBy,
      reviewedAt: item.reviewedAt ? item.reviewedAt.toISOString().split('T')[0] : null,
      reviewComments: item.reviewComments,
      createdAt: item.createdAt,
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
    const item = await this.prisma.leaveRequest.findUnique({
      where: { id },
      include: {
        requesterUser: true,
        student: {
          include: {
            user: true,
            class: true,
            section: true,
          },
        },
        teacher: {
          include: {
            user: true,
          },
        },
      },
    });

    if (!item) {
      throw new NotFoundException(`Leave request with ID ${id} not found.`);
    }

    // RBAC validation
    const roleName = currentUser.role?.name;
    let hasAccess = false;

    if (roleName === 'ADMIN' || item.requesterUserId === currentUser.id) {
      hasAccess = true;
    } else if (roleName === 'STUDENT' && item.student?.userId === currentUser.id) {
      hasAccess = true;
    } else if (roleName === 'TEACHER' && item.teacher?.userId === currentUser.id) {
      hasAccess = true;
    } else if (roleName === 'PARENT' && item.studentId) {
      const parent = await this.prisma.parentProfile.findUnique({
        where: { userId: currentUser.id },
      });
      const isLinked = await this.prisma.parentStudent.findUnique({
        where: {
          parentId_studentId: {
            parentId: parent?.id || 0,
            studentId: item.studentId,
          },
        },
      });
      if (isLinked) hasAccess = true;
    }

    if (!hasAccess) {
      throw new ForbiddenException(
        'Access denied: You are not authorized to view this leave request.',
      );
    }

    return {
      id: item.id,
      uuid: item.uuid,
      requesterUserId: item.requesterUserId,
      requesterName: `${item.requesterUser.firstName} ${item.requesterUser.lastName}`,
      studentId: item.studentId,
      studentName: item.student
        ? `${item.student.user.firstName} ${item.student.user.lastName}`
        : null,
      classSectionName: item.student
        ? `${item.student.class.name} - ${item.student.section.name}`
        : null,
      teacherId: item.teacherId,
      teacherName: item.teacher
        ? `${item.teacher.user.firstName} ${item.teacher.user.lastName}`
        : null,
      leaveType: item.leaveType,
      startDate: item.startDate.toISOString().split('T')[0],
      endDate: item.endDate.toISOString().split('T')[0],
      reason: item.reason,
      supportingDocument: item.supportingDocument,
      emergencyContact: item.emergencyContact,
      status: item.status,
      reviewedBy: item.reviewedBy,
      reviewedAt: item.reviewedAt ? item.reviewedAt.toISOString().split('T')[0] : null,
      reviewComments: item.reviewComments,
      createdAt: item.createdAt,
    };
  }

  async update(id: number, dto: Partial<CreateLeaveRequestDto>, currentUser: any) {
    const item = await this.prisma.leaveRequest.findUnique({
      where: { id },
    });
    if (!item) {
      throw new NotFoundException(`Leave request with ID ${id} not found.`);
    }

    // RBAC validation: Only Admin or the creator can update
    const isAdmin = currentUser.role?.name === 'ADMIN';
    if (!isAdmin && item.requesterUserId !== currentUser.id) {
      throw new ForbiddenException('Access denied: You cannot edit this leave request.');
    }

    // Prevent updates on resolved leaves unless Admin
    if (!isAdmin && item.status !== 'PENDING') {
      throw new BadRequestException(
        'Cannot update a leave request that is no longer pending.',
      );
    }

    const data: any = { ...dto };
    if (dto.startDate) data.startDate = this.normalizeDate(dto.startDate);
    if (dto.endDate) data.endDate = this.normalizeDate(dto.endDate);

    if (data.startDate && data.endDate && data.startDate > data.endDate) {
      throw new BadRequestException('Start date cannot be after end date.');
    }

    return this.prisma.leaveRequest.update({
      where: { id },
      data,
    });
  }

  async remove(id: number, currentUser: any) {
    const item = await this.prisma.leaveRequest.findUnique({
      where: { id },
    });
    if (!item) {
      throw new NotFoundException(`Leave request with ID ${id} not found.`);
    }

    const isAdmin = currentUser.role?.name === 'ADMIN';
    if (!isAdmin && item.requesterUserId !== currentUser.id) {
      throw new ForbiddenException('Access denied: You cannot delete this leave request.');
    }

    // Only pending requests can be deleted
    if (!isAdmin && item.status !== 'PENDING') {
      throw new BadRequestException(
        'Cannot delete a leave request that is no longer pending.',
      );
    }

    await this.prisma.leaveRequest.delete({
      where: { id },
    });

    return { id, deleted: true };
  }

  async approve(id: number, reviewComments: string, currentUser: any) {
    if (currentUser.role?.name !== 'ADMIN') {
      throw new ForbiddenException('Access denied: Admin reviewer role required.');
    }

    return this.prisma.$transaction(async (tx) => {
      const record = await tx.leaveRequest.findUnique({
        where: { id },
      });
      if (!record) {
        throw new NotFoundException(`Leave request with ID ${id} not found.`);
      }
      if (record.status !== 'PENDING') {
        throw new BadRequestException('Leave request is already resolved.');
      }

      const updated = await tx.leaveRequest.update({
        where: { id },
        data: {
          status: 'APPROVED',
          reviewedBy: currentUser.id,
          reviewedAt: new Date(),
          reviewComments,
        },
      });

      this.eventEmitter.emit('leave.approved', {
        leaveRequestId: id,
        reviewerUserId: currentUser.id,
        reviewComments,
      });

      return updated;
    });
  }

  async reject(id: number, reviewComments: string, currentUser: any) {
    if (currentUser.role?.name !== 'ADMIN') {
      throw new ForbiddenException('Access denied: Admin reviewer role required.');
    }

    return this.prisma.$transaction(async (tx) => {
      const record = await tx.leaveRequest.findUnique({
        where: { id },
      });
      if (!record) {
        throw new NotFoundException(`Leave request with ID ${id} not found.`);
      }
      if (record.status !== 'PENDING') {
        throw new BadRequestException('Leave request is already resolved.');
      }

      const updated = await tx.leaveRequest.update({
        where: { id },
        data: {
          status: 'REJECTED',
          reviewedBy: currentUser.id,
          reviewedAt: new Date(),
          reviewComments,
        },
      });

      this.eventEmitter.emit('leave.rejected', {
        leaveRequestId: id,
        reviewerUserId: currentUser.id,
        reviewComments,
      });

      return updated;
    });
  }

  async cancel(id: number, currentUser: any) {
    const record = await this.prisma.leaveRequest.findUnique({
      where: { id },
    });
    if (!record) {
      throw new NotFoundException(`Leave request with ID ${id} not found.`);
    }

    if (record.requesterUserId !== currentUser.id) {
      throw new ForbiddenException(
        'Access denied: You can only cancel leave requests you created.',
      );
    }

    if (record.status !== 'PENDING') {
      throw new BadRequestException(
        'Cannot cancel a leave request that is no longer pending.',
      );
    }

    return this.prisma.leaveRequest.update({
      where: { id },
      data: {
        status: 'CANCELLED',
      },
    });
  }
}
