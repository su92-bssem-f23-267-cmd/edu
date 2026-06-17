import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SubmitMarksDto } from './dto/submit-marks.dto';
import { MarkQueryDto } from './dto/mark-query.dto';

@Injectable()
export class MarksService {
  constructor(private readonly prisma: PrismaService) {}

  async submit(dto: SubmitMarksDto, teacherUserId: number) {
    const { examScheduleId, marks } = dto;

    // Get teacher profile if not admin (will be validated in controller via roles, but we link it)
    const user = await this.prisma.user.findUnique({
      where: { id: teacherUserId },
      include: { role: true },
    });

    const isTeacher = user?.role?.name === 'TEACHER';
    let teacherProfileId: number | null = null;
    if (isTeacher) {
      const teacher = await this.prisma.teacherProfile.findUnique({
        where: { userId: teacherUserId },
      });
      if (!teacher) {
        throw new ForbiddenException('Teacher profile not found.');
      }
      teacherProfileId = teacher.id;
    }

    // Verify Exam Schedule exists
    const schedule = await this.prisma.examSchedule.findUnique({
      where: { id: examScheduleId },
      include: { exam: true },
    });
    if (!schedule || schedule.deletedAt) {
      throw new NotFoundException(`Exam schedule with ID ${examScheduleId} not found.`);
    }

    // Exam status check: cannot enter marks if exam is cancelled
    if (schedule.exam.status === 'CANCELLED') {
      throw new BadRequestException('Cannot submit marks for a cancelled exam.');
    }

    // Transaction execution
    return this.prisma.$transaction(async (tx) => {
      const results: any[] = [];

      for (const entry of marks) {
        const { studentId, marksObtained, isAbsent, remarks } = entry;

        // Verify marks do not exceed max marks of schedule
        if (marksObtained > schedule.maxMarks) {
          throw new BadRequestException(
            `Marks obtained (${marksObtained}) cannot exceed maximum marks (${schedule.maxMarks}) for student ID ${studentId}.`,
          );
        }

        // Verify Student profile exists and is active
        const student = await tx.studentProfile.findFirst({
          where: { id: studentId, deletedAt: null, isActive: true },
        });
        if (!student) {
          throw new BadRequestException(`Active Student with ID ${studentId} does not exist.`);
        }

        // Validate Student is enrolled in the scheduled Class
        if (student.classId !== schedule.classId) {
          throw new BadRequestException(
            `Student with ID ${studentId} is in Class ${student.classId}, but the exam schedule is for Class ${schedule.classId}.`,
          );
        }

        // Validate Section (if schedule has sectionId)
        if (schedule.sectionId && student.sectionId !== schedule.sectionId) {
          throw new BadRequestException(
            `Student with ID ${studentId} is in Section ${student.sectionId}, but the exam schedule is for Section ${schedule.sectionId}.`,
          );
        }

        // Upsert Marks
        const record = await tx.mark.upsert({
          where: {
            examScheduleId_studentId: {
              examScheduleId,
              studentId,
            },
          },
          update: {
            marksObtained,
            isAbsent: isAbsent ?? false,
            remarks,
            gradedBy: teacherUserId,
          },
          create: {
            examScheduleId,
            studentId,
            marksObtained,
            isAbsent: isAbsent ?? false,
            remarks,
            gradedBy: teacherUserId,
          },
        });
        results.push(record);
      }

      return results;
    });
  }

  async findAll(query: MarkQueryDto, currentUser: any) {
    const {
      page = 1,
      limit = 10,
      sortBy,
      sortOrder,
      examScheduleId,
      studentId,
      classId,
      subjectId,
    } = query;
    const skip = (page - 1) * limit;

    const where: any = { deletedAt: null };

    if (examScheduleId) where.examScheduleId = examScheduleId;
    if (studentId) where.studentId = studentId;

    if (classId) {
      where.examSchedule = { ...where.examSchedule, classId };
    }
    if (subjectId) {
      where.examSchedule = { ...where.examSchedule, subjectId };
    }

    // RBAC Filter
    const roleName = currentUser.role?.name;
    if (roleName === 'STUDENT') {
      const student = await this.prisma.studentProfile.findUnique({
        where: { userId: currentUser.id },
      });
      if (!student) {
        throw new ForbiddenException('Student profile not found.');
      }
      where.studentId = student.id;
    } else if (roleName === 'PARENT') {
      const parent = await this.prisma.parentProfile.findUnique({
        where: { userId: currentUser.id },
      });
      if (!parent) {
        throw new ForbiddenException('Parent profile not found.');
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
        throw new ForbiddenException('Teacher profile not found.');
      }
      // Teachers see marks for sections they are class teacher of, or assigned classes
      where.OR = [
        {
          examSchedule: {
            class: {
              sections: {
                some: { classTeacherId: teacher.id },
              },
            },
          },
        },
        {
          examSchedule: {
            class: {
              assignments: {
                some: { teacherId: teacher.id, deletedAt: null },
              },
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
      this.prisma.mark.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: {
          student: {
            include: {
              user: true,
            },
          },
          examSchedule: {
            include: {
              exam: true,
              subject: true,
            },
          },
        },
      }),
      this.prisma.mark.count({ where }),
    ]);

    const formatted = items.map((item) => ({
      id: item.id,
      uuid: item.uuid,
      studentId: item.studentId,
      studentName: `${item.student.user.firstName} ${item.student.user.lastName}`,
      examName: item.examSchedule.exam.name,
      subjectName: item.examSchedule.subject.name,
      subjectCode: item.examSchedule.subject.code,
      marksObtained: item.marksObtained,
      maxMarks: item.examSchedule.maxMarks,
      isAbsent: item.isAbsent,
      remarks: item.remarks,
      gradedBy: item.gradedBy,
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

  async getMarksBySchedule(examScheduleId: number, currentUser: any) {
    // Check access first
    const schedule = await this.prisma.examSchedule.findUnique({
      where: { id: examScheduleId },
    });
    if (!schedule || schedule.deletedAt) {
      throw new NotFoundException(`Exam schedule with ID ${examScheduleId} not found.`);
    }

    const roleName = currentUser.role?.name;
    if (roleName === 'TEACHER') {
      const teacher = await this.prisma.teacherProfile.findUnique({
        where: { userId: currentUser.id },
      });
      if (!teacher) {
        throw new ForbiddenException('Teacher profile not found.');
      }
      // Validate that this teacher teaches this class/subject
      const assigned = await this.prisma.teacherAssignment.findFirst({
        where: {
          teacherId: teacher.id,
          classId: schedule.classId,
          sectionId: schedule.sectionId || undefined,
          subjectId: schedule.subjectId,
          deletedAt: null,
        },
      });
      const isClassTeacher = schedule.sectionId
        ? await this.prisma.section.findFirst({
            where: { id: schedule.sectionId, classTeacherId: teacher.id },
          })
        : null;

      if (!assigned && !isClassTeacher) {
        throw new ForbiddenException('Access denied: You are not assigned to grade this slot.');
      }
    }

    const items = await this.prisma.mark.findMany({
      where: { examScheduleId, deletedAt: null },
      include: {
        student: {
          include: {
            user: true,
          },
        },
      },
    });

    return items.map((item) => ({
      studentId: item.studentId,
      rollNumber: item.student.rollNumber,
      studentName: `${item.student.user.firstName} ${item.student.user.lastName}`,
      marksObtained: item.marksObtained,
      isAbsent: item.isAbsent,
      remarks: item.remarks,
    }));
  }
}
