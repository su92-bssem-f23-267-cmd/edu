import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MarkTeacherAttendanceDto } from './dto/mark-teacher-attendance.dto';
import { TeacherAttendanceQueryDto } from './dto/teacher-attendance-query.dto';

@Injectable()
export class TeacherAttendanceService {
  constructor(private readonly prisma: PrismaService) {}

  private normalizeDate(dateStr: string): Date {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) {
      throw new BadRequestException(`Invalid date format: ${dateStr}`);
    }
    date.setUTCHours(0, 0, 0, 0);
    return date;
  }

  async mark(dto: MarkTeacherAttendanceDto, currentUser: any) {
    const { teacherId, attendanceDate: dateStr, status, remarks } = dto;
    const attendanceDate = this.normalizeDate(dateStr);

    // 1. Verify teacher exists
    const teacher = await this.prisma.teacherProfile.findUnique({
      where: { id: teacherId, deletedAt: null },
    });
    if (!teacher) {
      throw new NotFoundException(`Teacher with ID ${teacherId} not found.`);
    }

    // 2. Prevent duplicate daily attendance
    const existing = await this.prisma.teacherAttendance.findUnique({
      where: {
        teacherId_attendanceDate: {
          teacherId,
          attendanceDate,
        },
      },
    });
    if (existing) {
      throw new ConflictException(
        `Teacher attendance for ID ${teacherId} on ${dateStr} is already marked.`,
      );
    }

    return this.prisma.teacherAttendance.create({
      data: {
        teacherId,
        attendanceDate,
        status,
        remarks,
        markedBy: currentUser.id,
      },
    });
  }

  async findAll(query: TeacherAttendanceQueryDto, currentUser: any) {
    const {
      page = 1,
      limit = 10,
      search,
      sortBy,
      sortOrder,
      dateFrom,
      dateTo,
      status,
      teacherId,
    } = query;
    const skip = (page - 1) * limit;

    const where: any = {};

    // Apply base filters
    if (status) where.status = status;

    if (dateFrom || dateTo) {
      where.attendanceDate = {};
      if (dateFrom) {
        where.attendanceDate.gte = this.normalizeDate(dateFrom);
      }
      if (dateTo) {
        where.attendanceDate.lte = this.normalizeDate(dateTo);
      }
    }

    if (search) {
      where.teacher = {
        OR: [
          { employeeId: { contains: search, mode: 'insensitive' } },
          {
            user: {
              OR: [
                { firstName: { contains: search, mode: 'insensitive' } },
                { lastName: { contains: search, mode: 'insensitive' } },
              ],
            },
          },
        ],
      };
    }

    // RBAC logic to filter visible records
    const roleName = currentUser.role?.name;
    const targetTeacherId = currentUser.forcedTeacherId || teacherId;

    if (roleName === 'TEACHER') {
      const teacher = await this.prisma.teacherProfile.findUnique({
        where: { userId: currentUser.id },
      });
      if (!teacher) {
        throw new ForbiddenException('Access denied: Teacher profile not found.');
      }
      where.teacherId = teacher.id;
    } else if (roleName === 'ADMIN') {
      if (targetTeacherId) {
        where.teacherId = targetTeacherId;
      }
    } else {
      throw new ForbiddenException('Access denied: Insufficient privileges.');
    }

    const orderBy: any = {};
    if (sortBy) {
      orderBy[sortBy] = sortOrder || 'asc';
    } else {
      orderBy.attendanceDate = 'desc';
    }

    const [items, total] = await Promise.all([
      this.prisma.teacherAttendance.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: {
          teacher: {
            include: {
              user: true,
            },
          },
        },
      }),
      this.prisma.teacherAttendance.count({ where }),
    ]);

    const formatted = items.map((item) => ({
      id: item.id,
      uuid: item.uuid,
      teacherId: item.teacherId,
      firstName: item.teacher.user.firstName,
      lastName: item.teacher.user.lastName,
      employeeId: item.teacher.employeeId,
      attendanceDate: item.attendanceDate.toISOString().split('T')[0],
      status: item.status,
      remarks: item.remarks,
      markedBy: item.markedBy,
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
    const record = await this.prisma.teacherAttendance.findUnique({
      where: { id },
      include: {
        teacher: {
          include: {
            user: true,
          },
        },
      },
    });

    if (!record) {
      throw new NotFoundException(`Attendance record with ID ${id} not found.`);
    }

    // RBAC check: Only Admin or the Teacher themselves can view
    const roleName = currentUser.role?.name;
    if (roleName === 'TEACHER' && record.teacher.userId !== currentUser.id) {
      throw new ForbiddenException(
        'Access denied: You can only view your own attendance records.',
      );
    } else if (roleName !== 'ADMIN' && roleName !== 'TEACHER') {
      throw new ForbiddenException('Access denied: Insufficient privileges.');
    }

    return {
      id: record.id,
      uuid: record.uuid,
      teacherId: record.teacherId,
      firstName: record.teacher.user.firstName,
      lastName: record.teacher.user.lastName,
      employeeId: record.teacher.employeeId,
      attendanceDate: record.attendanceDate.toISOString().split('T')[0],
      status: record.status,
      remarks: record.remarks,
      markedBy: record.markedBy,
      createdAt: record.createdAt,
    };
  }

  async update(id: number, status: string, remarks: string, currentUser: any) {
    // Only Admin can update teacher attendance
    if (currentUser.role?.name !== 'ADMIN') {
      throw new ForbiddenException('Access denied: Admin only.');
    }

    const record = await this.prisma.teacherAttendance.findUnique({
      where: { id },
    });
    if (!record) {
      throw new NotFoundException(`Attendance record with ID ${id} not found.`);
    }

    return this.prisma.teacherAttendance.update({
      where: { id },
      data: {
        status: status as any,
        remarks: remarks !== undefined ? remarks : record.remarks,
        markedBy: currentUser.id,
      },
    });
  }

  async remove(id: number, currentUser: any) {
    // Only Admin can delete teacher attendance
    if (currentUser.role?.name !== 'ADMIN') {
      throw new ForbiddenException('Access denied: Admin only.');
    }

    const record = await this.prisma.teacherAttendance.findUnique({
      where: { id },
    });
    if (!record) {
      throw new NotFoundException(`Attendance record with ID ${id} not found.`);
    }

    await this.prisma.teacherAttendance.delete({
      where: { id },
    });

    return { id, deleted: true };
  }
}
