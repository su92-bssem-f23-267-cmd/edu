import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { GenerateReportCardsDto } from './dto/generate-report-cards.dto';
import { UpdateReportCardRemarksDto } from './dto/update-report-card-remarks.dto';

@Injectable()
export class ReportCardsService {
  constructor(private readonly prisma: PrismaService) {}

  async generate(dto: GenerateReportCardsDto) {
    const { examId, classId, sectionId } = dto;

    // Check Exam exists
    const exam = await this.prisma.exam.findFirst({
      where: { id: examId, deletedAt: null },
    });
    if (!exam) {
      throw new NotFoundException(`Exam with ID ${examId} not found.`);
    }

    // Verify results exist for this class + exam. If not, suggest generating results first.
    const studentFilter: any = { classId, deletedAt: null, isActive: true };
    if (sectionId) studentFilter.sectionId = sectionId;

    const students = await this.prisma.studentProfile.findMany({
      where: studentFilter,
    });
    if (students.length === 0) {
      throw new BadRequestException('No active students found in this class.');
    }

    const studentIds = students.map((s) => s.id);
    const results = await this.prisma.result.findMany({
      where: {
        examId,
        studentId: { in: studentIds },
        deletedAt: null,
      },
      orderBy: { percentage: 'desc' },
    });

    if (results.length === 0) {
      throw new BadRequestException('No consolidated results found for this exam and class. Please generate results first.');
    }

    // Calculate ranks
    const ranksMap = new Map<number, number>();
    let currentRank = 1;
    results.forEach((r, index) => {
      if (index > 0 && Number(results[index - 1].percentage) > Number(r.percentage)) {
        currentRank = index + 1;
      }
      ranksMap.set(r.studentId, currentRank);
    });

    const generatedReportCards: any[] = [];

    // For each student, compute attendance percentage and upsert ReportCard
    for (const student of students) {
      const rank = ranksMap.get(student.id) || null;

      // Calculate attendance percentage within exam start/end date
      const totalAttendances = await this.prisma.studentAttendance.count({
        where: {
          studentId: student.id,
          attendanceDate: {
            gte: exam.startDate,
            lte: exam.endDate,
          },
        },
      });

      const presentAttendances = await this.prisma.studentAttendance.count({
        where: {
          studentId: student.id,
          attendanceDate: {
            gte: exam.startDate,
            lte: exam.endDate,
          },
          status: { in: ['PRESENT', 'LATE'] },
        },
      });

      const attendancePercentage = totalAttendances > 0 
        ? (presentAttendances / totalAttendances) * 100 
        : 100.0; // Default to 100 if no attendance recorded in duration

      const record = await this.prisma.reportCard.upsert({
        where: {
          examId_studentId: {
            examId,
            studentId: student.id,
          },
        },
        update: {
          attendancePercentage,
          rank,
        },
        create: {
          examId,
          studentId: student.id,
          attendancePercentage,
          rank,
          isPublished: false,
        },
      });

      generatedReportCards.push(record);
    }

    return {
      message: `Report cards successfully generated/refreshed for ${generatedReportCards.length} students.`,
      examId,
      classId,
      generatedCount: generatedReportCards.length,
    };
  }

  async updateRemarks(id: number, dto: UpdateReportCardRemarksDto, userId: number) {
    const reportCard = await this.prisma.reportCard.findFirst({
      where: { id, deletedAt: null },
    });
    if (!reportCard) {
      throw new NotFoundException(`Report card with ID ${id} not found.`);
    }

    // Verify user role if needed (controller ensures teacher/admin, but we just save)
    return this.prisma.reportCard.update({
      where: { id },
      data: {
        teacherRemarks: dto.teacherRemarks,
        principalRemarks: dto.principalRemarks,
      },
    });
  }

  async togglePublish(id: number, isPublished: boolean) {
    const reportCard = await this.prisma.reportCard.findFirst({
      where: { id, deletedAt: null },
    });
    if (!reportCard) {
      throw new NotFoundException(`Report card with ID ${id} not found.`);
    }

    return this.prisma.reportCard.update({
      where: { id },
      data: {
        isPublished,
        publishedAt: isPublished ? new Date() : null,
      },
    });
  }

  async findOneStudentReportCards(studentId: number, currentUser: any) {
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
        throw new ForbiddenException('Access denied: You can only view your own report cards.');
      }
    }

    return this.prisma.reportCard.findMany({
      where: {
        studentId,
        deletedAt: null,
        isPublished: (roleName === 'STUDENT' || roleName === 'PARENT') ? true : undefined,
      },
      include: {
        exam: true,
        student: {
          include: {
            user: true,
            class: true,
            section: true,
            results: {
              where: { deletedAt: null },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findMyReportCards(studentUserId: number) {
    const student = await this.prisma.studentProfile.findUnique({
      where: { userId: studentUserId },
    });
    if (!student) {
      throw new NotFoundException('Student profile not found.');
    }

    return this.prisma.reportCard.findMany({
      where: {
        studentId: student.id,
        isPublished: true,
        deletedAt: null,
      },
      include: {
        exam: true,
        student: {
          include: {
            user: true,
            class: true,
            section: true,
            results: {
              where: { deletedAt: null },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}
