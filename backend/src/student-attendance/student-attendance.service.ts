import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EventEmitterService } from '../common/events/event-emitter.service';
import { MarkStudentAttendanceDto } from './dto/mark-student-attendance.dto';
import { BulkMarkStudentAttendanceDto } from './dto/bulk-mark-student-attendance.dto';
import { StudentAttendanceQueryDto } from './dto/student-attendance-query.dto';

@Injectable()
export class StudentAttendanceService {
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

  private async verifyTeacherAssignment(
    teacherUserId: number,
    classId: number,
    sectionId: number,
  ) {
    const teacher = await this.prisma.teacherProfile.findUnique({
      where: { userId: teacherUserId },
    });
    if (!teacher) {
      throw new ForbiddenException(
        'Access denied: User is not associated with a Teacher profile.',
      );
    }

    const isClassTeacher = await this.prisma.section.findFirst({
      where: { id: sectionId, classTeacherId: teacher.id, deletedAt: null },
    });

    const isAssigned = await this.prisma.teacherAssignment.findFirst({
      where: { teacherId: teacher.id, classId, sectionId, deletedAt: null },
    });

    if (!isClassTeacher && !isAssigned) {
      throw new ForbiddenException(
        'Access denied: You are not assigned to mark attendance for this class or section.',
      );
    }
    return teacher.id;
  }

  async mark(dto: MarkStudentAttendanceDto, currentUser: any) {
    const { studentId, classId, sectionId, attendanceDate: dateStr, status, remarks } = dto;
    const attendanceDate = this.normalizeDate(dateStr);

    // 1. RBAC check for Teachers
    if (currentUser.role?.name === 'TEACHER') {
      await this.verifyTeacherAssignment(currentUser.id, classId, sectionId);
    }

    // 2. Validate Student belongs to the given class & section
    const student = await this.prisma.studentProfile.findFirst({
      where: { id: studentId, classId, sectionId, deletedAt: null },
    });
    if (!student) {
      throw new NotFoundException(
        `Student with ID ${studentId} not found in Class ${classId} Section ${sectionId}.`,
      );
    }

    // 3. Prevent Duplicate daily attendance
    const existing = await this.prisma.studentAttendance.findUnique({
      where: {
        studentId_attendanceDate: {
          studentId,
          attendanceDate,
        },
      },
    });
    if (existing) {
      throw new ConflictException(
        `Attendance for student ID ${studentId} on ${dateStr} is already marked. Please use update instead.`,
      );
    }

    const record = await this.prisma.studentAttendance.create({
      data: {
        studentId,
        classId,
        sectionId,
        attendanceDate,
        status,
        remarks,
        markedBy: currentUser.id,
      },
      include: {
        student: {
          include: {
            user: true,
          },
        },
      },
    });

    if (status === 'ABSENT') {
      this.eventEmitter.emit('student.absent', {
        studentId,
        studentName: `${record.student.user.firstName} ${record.student.user.lastName}`,
        date: attendanceDate.toISOString().split('T')[0],
        classId,
        sectionId,
        markedBy: currentUser.id,
      });
    }

    return record;
  }

  async bulkMark(dto: BulkMarkStudentAttendanceDto, currentUser: any) {
    const { classId, sectionId, attendanceDate: dateStr, records } = dto;
    const attendanceDate = this.normalizeDate(dateStr);

    // 1. RBAC check for Teachers
    if (currentUser.role?.name === 'TEACHER') {
      await this.verifyTeacherAssignment(currentUser.id, classId, sectionId);
    }

    // 2. Validate that the class and section exist
    const classExists = await this.prisma.class.findFirst({
      where: { id: classId, deletedAt: null },
    });
    if (!classExists) {
      throw new NotFoundException(`Class with ID ${classId} not found.`);
    }
    const sectionExists = await this.prisma.section.findFirst({
      where: { id: sectionId, classId, deletedAt: null },
    });
    if (!sectionExists) {
      throw new NotFoundException(
        `Section with ID ${sectionId} not found in Class ${classId}.`,
      );
    }

    // 3. Verify all student IDs belong to this class and section
    const studentIds = records.map((r) => r.studentId);
    const uniqueStudentIds = [...new Set(studentIds)];
    if (uniqueStudentIds.length !== studentIds.length) {
      throw new BadRequestException('Duplicate student IDs present in payload.');
    }

    const students = await this.prisma.studentProfile.findMany({
      where: {
        id: { in: studentIds },
        classId,
        sectionId,
        deletedAt: null,
      },
      include: {
        user: true,
      },
    });

    if (students.length !== studentIds.length) {
      throw new BadRequestException(
        'Some student IDs are invalid or do not belong to the specified class and section.',
      );
    }

    const studentMap = new Map(students.map((s) => [s.id, s]));

    // 4. Run Transaction
    return this.prisma.$transaction(async (tx) => {
      const results = [];

      for (const recordDto of records) {
        const student = studentMap.get(recordDto.studentId);
        if (!student) {
          throw new BadRequestException(`Student with ID ${recordDto.studentId} not found.`);
        }
        const record = await tx.studentAttendance.upsert({
          where: {
            studentId_attendanceDate: {
              studentId: recordDto.studentId,
              attendanceDate,
            },
          },
          create: {
            studentId: recordDto.studentId,
            classId,
            sectionId,
            attendanceDate,
            status: recordDto.status,
            remarks: recordDto.remarks,
            markedBy: currentUser.id,
          },
          update: {
            status: recordDto.status,
            remarks: recordDto.remarks,
            markedBy: currentUser.id,
          },
        });

        if (recordDto.status === 'ABSENT') {
          this.eventEmitter.emit('student.absent', {
            studentId: recordDto.studentId,
            studentName: `${student.user.firstName} ${student.user.lastName}`,
            date: attendanceDate.toISOString().split('T')[0],
            classId,
            sectionId,
            markedBy: currentUser.id,
          });
        }

        results.push(record);
      }

      return results;
    });
  }

  async findAll(query: StudentAttendanceQueryDto, currentUser: any) {
    const {
      page = 1,
      limit = 10,
      search,
      sortBy,
      sortOrder,
      dateFrom,
      dateTo,
      status,
      classId,
      sectionId,
    } = query;
    const skip = (page - 1) * limit;

    const where: any = {};

    // Apply base filters
    if (status) where.status = status;
    if (classId) where.classId = classId;
    if (sectionId) where.sectionId = sectionId;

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
      where.student = {
        OR: [
          { admissionNumber: { contains: search, mode: 'insensitive' } },
          { rollNumber: { contains: search, mode: 'insensitive' } },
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
    const targetStudentId = currentUser.forcedStudentId;

    if (targetStudentId !== undefined) {
      const student = await this.prisma.studentProfile.findFirst({
        where: { id: targetStudentId, deletedAt: null },
        include: { section: true },
      });
      if (!student) {
        throw new NotFoundException(`Student profile with ID ${targetStudentId} not found.`);
      }

      if (roleName === 'STUDENT' && student.userId !== currentUser.id) {
        throw new ForbiddenException(
          'Access denied: You can only view your own attendance records.',
        );
      } else if (roleName === 'PARENT') {
        const parent = await this.prisma.parentProfile.findUnique({
          where: { userId: currentUser.id },
        });
        const isLinked = await this.prisma.parentStudent.findUnique({
          where: {
            parentId_studentId: {
              parentId: parent?.id || 0,
              studentId: targetStudentId,
            },
          },
        });
        if (!isLinked) {
          throw new ForbiddenException(
            'Access denied: Student is not linked to your parent account.',
          );
        }
      } else if (roleName === 'TEACHER') {
        const teacher = await this.prisma.teacherProfile.findUnique({
          where: { userId: currentUser.id },
        });
        const isClassTeacher = student.section.classTeacherId === teacher?.id;
        const isAssigned = await this.prisma.teacherAssignment.findFirst({
          where: {
            teacherId: teacher?.id || 0,
            classId: student.classId,
            sectionId: student.sectionId,
            deletedAt: null,
          },
        });
        if (!isClassTeacher && !isAssigned) {
          throw new ForbiddenException(
            "Access denied: You are not assigned to this student's class/section.",
          );
        }
      }
      where.studentId = targetStudentId;
    } else {
      if (roleName === 'STUDENT') {
        const student = await this.prisma.studentProfile.findUnique({
          where: { userId: currentUser.id },
        });
        if (!student) {
          throw new ForbiddenException('Access denied: Student profile not found.');
        }
        where.studentId = student.id;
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
      } else if (roleName === 'TEACHER') {
        const teacher = await this.prisma.teacherProfile.findUnique({
          where: { userId: currentUser.id },
        });
        if (!teacher) {
          throw new ForbiddenException('Access denied: Teacher profile not found.');
        }
        // Limit to sections assigned to teacher
        const assignedSections = await this.prisma.section.findMany({
          where: {
            OR: [
              { classTeacherId: teacher.id },
              {
                assignments: {
                  some: { teacherId: teacher.id, deletedAt: null },
                },
              },
            ],
            deletedAt: null,
          },
        });
        const sectionIds = assignedSections.map((s) => s.id);
        where.sectionId = { in: sectionIds };
      }
    }

    const orderBy: any = {};
    if (sortBy) {
      orderBy[sortBy] = sortOrder || 'asc';
    } else {
      orderBy.attendanceDate = 'desc';
    }

    const [items, total] = await Promise.all([
      this.prisma.studentAttendance.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: {
          student: {
            include: {
              user: true,
              class: true,
              section: true,
            },
          },
        },
      }),
      this.prisma.studentAttendance.count({ where }),
    ]);

    const formatted = items.map((item) => ({
      id: item.id,
      uuid: item.uuid,
      studentId: item.studentId,
      firstName: item.student.user.firstName,
      lastName: item.student.user.lastName,
      rollNumber: item.student.rollNumber,
      admissionNumber: item.student.admissionNumber,
      classId: item.classId,
      className: item.student.class.name,
      sectionId: item.sectionId,
      sectionName: item.student.section.name,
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
    const record = await this.prisma.studentAttendance.findUnique({
      where: { id },
      include: {
        student: {
          include: {
            user: true,
            class: true,
            section: true,
          },
        },
      },
    });

    if (!record) {
      throw new NotFoundException(`Attendance record with ID ${id} not found.`);
    }

    // RBAC validation
    const roleName = currentUser.role?.name;
    if (roleName === 'STUDENT') {
      if (record.student.userId !== currentUser.id) {
        throw new ForbiddenException(
          'Access denied: You can only view your own attendance records.',
        );
      }
    } else if (roleName === 'PARENT') {
      const parent = await this.prisma.parentProfile.findUnique({
        where: { userId: currentUser.id },
      });
      const isLinked = await this.prisma.parentStudent.findUnique({
        where: {
          parentId_studentId: {
            parentId: parent?.id || 0,
            studentId: record.studentId,
          },
        },
      });
      if (!isLinked) {
        throw new ForbiddenException(
          'Access denied: Student is not linked to your parent account.',
        );
      }
    } else if (roleName === 'TEACHER') {
      const teacher = await this.prisma.teacherProfile.findUnique({
        where: { userId: currentUser.id },
      });
      const isClassTeacher = record.student.section.classTeacherId === teacher?.id;
      const isAssigned = await this.prisma.teacherAssignment.findFirst({
        where: {
          teacherId: teacher?.id || 0,
          classId: record.classId,
          sectionId: record.sectionId,
          deletedAt: null,
        },
      });
      if (!isClassTeacher && !isAssigned) {
        throw new ForbiddenException(
          'Access denied: You are not assigned to this class/section.',
        );
      }
    }

    return {
      id: record.id,
      uuid: record.uuid,
      studentId: record.studentId,
      firstName: record.student.user.firstName,
      lastName: record.student.user.lastName,
      rollNumber: record.student.rollNumber,
      admissionNumber: record.student.admissionNumber,
      classId: record.classId,
      className: record.student.class.name,
      sectionId: record.sectionId,
      sectionName: record.student.section.name,
      attendanceDate: record.attendanceDate.toISOString().split('T')[0],
      status: record.status,
      remarks: record.remarks,
      markedBy: record.markedBy,
      createdAt: record.createdAt,
    };
  }

  async update(id: number, status: string, remarks: string, currentUser: any) {
    const record = await this.prisma.studentAttendance.findUnique({
      where: { id },
      include: {
        student: {
          include: {
            user: true,
          },
        },
      },
    });
    if (!record) {
      throw new NotFoundException(`Attendance record with ID ${id} not found.`);
    }

    // RBAC validation: Only Admin or Assigned Teachers can edit
    if (currentUser.role?.name === 'TEACHER') {
      await this.verifyTeacherAssignment(currentUser.id, record.classId, record.sectionId);
    } else if (currentUser.role?.name !== 'ADMIN') {
      throw new ForbiddenException('Access denied: Insufficient privileges.');
    }

    const updated = await this.prisma.studentAttendance.update({
      where: { id },
      data: {
        status: status as any,
        remarks: remarks !== undefined ? remarks : record.remarks,
        markedBy: currentUser.id,
      },
    });

    if (status === 'ABSENT' && record.status !== 'ABSENT') {
      this.eventEmitter.emit('student.absent', {
        studentId: record.studentId,
        studentName: `${record.student.user.firstName} ${record.student.user.lastName}`,
        date: record.attendanceDate.toISOString().split('T')[0],
        classId: record.classId,
        sectionId: record.sectionId,
        markedBy: currentUser.id,
      });
    }

    return updated;
  }

  async remove(id: number, currentUser: any) {
    const record = await this.prisma.studentAttendance.findUnique({
      where: { id },
    });
    if (!record) {
      throw new NotFoundException(`Attendance record with ID ${id} not found.`);
    }

    // RBAC validation: Only Admin or Assigned Teachers can delete
    if (currentUser.role?.name === 'TEACHER') {
      await this.verifyTeacherAssignment(currentUser.id, record.classId, record.sectionId);
    } else if (currentUser.role?.name !== 'ADMIN') {
      throw new ForbiddenException('Access denied: Insufficient privileges.');
    }

    await this.prisma.studentAttendance.delete({
      where: { id },
    });

    return { id, deleted: true };
  }
}
