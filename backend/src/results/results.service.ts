import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { GenerateResultsDto } from './dto/generate-results.dto';
import { ResultStatus } from '@prisma/client';

@Injectable()
export class ResultsService {
  constructor(private readonly prisma: PrismaService) {}

  private calculateGradeAndGpa(percentage: number): { grade: string; gpa: number } {
    if (percentage >= 90.0) return { grade: 'A+', gpa: 4.0 };
    if (percentage >= 80.0) return { grade: 'A', gpa: 3.75 };
    if (percentage >= 70.0) return { grade: 'B', gpa: 3.00 };
    if (percentage >= 60.0) return { grade: 'C', gpa: 2.00 };
    if (percentage >= 50.0) return { grade: 'D', gpa: 1.00 };
    return { grade: 'F', gpa: 0.0 };
  }

  async generate(dto: GenerateResultsDto) {
    const { examId, classId, sectionId } = dto;

    // Check Exam exists
    const exam = await this.prisma.exam.findFirst({
      where: { id: examId, deletedAt: null },
    });
    if (!exam) {
      throw new NotFoundException(`Exam with ID ${examId} not found.`);
    }

    // Fetch students in Class/Section
    const studentQuery: any = { classId, deletedAt: null, isActive: true };
    if (sectionId) studentQuery.sectionId = sectionId;

    const students = await this.prisma.studentProfile.findMany({
      where: studentQuery,
    });

    if (students.length === 0) {
      throw new BadRequestException('No active students found in the specified class/section.');
    }

    // Fetch all exam schedules for this exam + class/section
    const scheduleQuery: any = { examId, classId, deletedAt: null };
    if (sectionId) {
      scheduleQuery.OR = [
        { sectionId },
        { sectionId: null }, // class-wide exam slots
      ];
    }
    const schedules = await this.prisma.examSchedule.findMany({
      where: scheduleQuery,
    });

    if (schedules.length === 0) {
      throw new BadRequestException('No exam schedules configured for this exam and class.');
    }

    const scheduleIds = schedules.map((s) => s.id);
    const totalMaxMarks = schedules.reduce((acc, s) => acc + s.maxMarks, 0);

    const generatedResults: any[] = [];

    // For each student, collect marks and upsert consolidated result
    for (const student of students) {
      const marks = await this.prisma.mark.findMany({
        where: {
          studentId: student.id,
          examScheduleId: { in: scheduleIds },
          deletedAt: null,
        },
      });

      // Sum obtained marks. If student was absent, treat as 0.
      let totalObtainedMarks = 0;
      marks.forEach((m) => {
        if (!m.isAbsent) {
          totalObtainedMarks += Number(m.marksObtained);
        }
      });

      // Compute stats
      const percentage = totalMaxMarks > 0 ? (totalObtainedMarks / totalMaxMarks) * 100 : 0;
      const { grade, gpa } = this.calculateGradeAndGpa(percentage);

      const resultRecord = await this.prisma.result.upsert({
        where: {
          examId_studentId: {
            examId,
            studentId: student.id,
          },
        },
        update: {
          totalMaxMarks,
          totalObtainedMarks,
          percentage,
          grade,
          gpa,
          status: ResultStatus.PENDING, // Goes back to draft on recalculation
        },
        create: {
          examId,
          studentId: student.id,
          totalMaxMarks,
          totalObtainedMarks,
          percentage,
          grade,
          gpa,
          status: ResultStatus.PENDING,
        },
      });

      generatedResults.push(resultRecord);
    }

    return {
      message: `Results successfully generated/recalculated for ${generatedResults.length} students.`,
      examId,
      totalMaxMarks,
      generatedCount: generatedResults.length,
    };
  }

  async publish(examId: number) {
    const exam = await this.prisma.exam.findFirst({
      where: { id: examId, deletedAt: null },
    });
    if (!exam) {
      throw new NotFoundException(`Exam with ID ${examId} not found.`);
    }

    const update = await this.prisma.result.updateMany({
      where: { examId, status: ResultStatus.PENDING },
      data: { status: ResultStatus.PUBLISHED },
    });

    return {
      message: `Results successfully published for Exam ID ${examId}.`,
      count: update.count,
    };
  }

  async findOneStudentResults(studentId: number, currentUser: any) {
    // RBAC: Parents can only see their own children
    const roleName = currentUser.role?.name;
    if (roleName === 'PARENT') {
      const parent = await this.prisma.parentProfile.findUnique({
        where: { userId: currentUser.id },
      });
      if (!parent) throw new ForbiddenException('Parent profile not found.');

      const linked = await this.prisma.parentStudent.findUnique({
        where: { parentId_studentId: { parentId: parent.id, studentId } },
      });
      if (!linked) {
        throw new ForbiddenException('Access denied: Student is not linked to you.');
      }
    } else if (roleName === 'STUDENT') {
      const student = await this.prisma.studentProfile.findUnique({
        where: { userId: currentUser.id },
      });
      if (!student || student.id !== studentId) {
        throw new ForbiddenException('Access denied: You can only view your own results.');
      }
    }

    const results = await this.prisma.result.findMany({
      where: {
        studentId,
        deletedAt: null,
        // Parents and students see only published results
        status: (roleName === 'STUDENT' || roleName === 'PARENT') ? ResultStatus.PUBLISHED : undefined,
      },
      include: {
        exam: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return results;
  }

  async findMyResults(studentUserId: number) {
    const student = await this.prisma.studentProfile.findUnique({
      where: { userId: studentUserId },
    });
    if (!student) {
      throw new NotFoundException('Student profile not found.');
    }

    return this.prisma.result.findMany({
      where: {
        studentId: student.id,
        status: ResultStatus.PUBLISHED,
        deletedAt: null,
      },
      include: {
        exam: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async generateMeritList(examId: number, classId: number, sectionId?: number) {
    const exam = await this.prisma.exam.findFirst({
      where: { id: examId, deletedAt: null },
    });
    if (!exam) {
      throw new NotFoundException(`Exam with ID ${examId} not found.`);
    }

    const studentFilter: any = { classId, deletedAt: null, isActive: true };
    if (sectionId) studentFilter.sectionId = sectionId;

    const students = await this.prisma.studentProfile.findMany({
      where: studentFilter,
    });
    const studentIds = students.map((s) => s.id);

    const results = await this.prisma.result.findMany({
      where: {
        examId,
        studentId: { in: studentIds },
        deletedAt: null,
      },
      include: {
        student: {
          include: {
            user: true,
            section: true,
          },
        },
      },
      orderBy: { percentage: 'desc' },
    });

    // Compute ranks dynamically in memory
    let currentRank = 1;
    return results.map((r, index) => {
      if (index > 0 && Number(results[index - 1].percentage) > Number(r.percentage)) {
        currentRank = index + 1;
      }
      return {
        rank: currentRank,
        studentId: r.studentId,
        rollNumber: r.student.rollNumber,
        studentName: `${r.student.user.firstName} ${r.student.user.lastName}`,
        sectionName: r.student.section.name,
        totalMaxMarks: r.totalMaxMarks,
        totalObtainedMarks: r.totalObtainedMarks,
        percentage: r.percentage,
        grade: r.grade,
        gpa: r.gpa,
        status: r.status,
      };
    });
  }
}
