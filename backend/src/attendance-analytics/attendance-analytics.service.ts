import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AttendanceAnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  private normalizeDate(dateStr: string): Date {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) {
      throw new BadRequestException(`Invalid date format: ${dateStr}`);
    }
    date.setUTCHours(0, 0, 0, 0);
    return date;
  }

  private getDefaultDateRange(dateFromStr?: string, dateToStr?: string) {
    let dateFrom: Date;
    let dateTo: Date;

    if (dateToStr) {
      dateTo = this.normalizeDate(dateToStr);
    } else {
      dateTo = new Date();
      dateTo.setUTCHours(23, 59, 59, 999);
    }

    if (dateFromStr) {
      dateFrom = this.normalizeDate(dateFromStr);
    } else {
      dateFrom = new Date();
      dateFrom.setDate(dateFrom.getDate() - 30);
      dateFrom.setUTCHours(0, 0, 0, 0);
    }

    return { dateFrom, dateTo };
  }

  async getOverview(dateFromStr?: string, dateToStr?: string) {
    const { dateFrom, dateTo } = this.getDefaultDateRange(dateFromStr, dateToStr);

    const records = await this.prisma.studentAttendance.findMany({
      where: {
        attendanceDate: {
          gte: dateFrom,
          lte: dateTo,
        },
      },
    });

    let present = 0;
    let absent = 0;
    let late = 0;
    let excused = 0;

    const dailyTrendsMap = new Map<string, { present: number; total: number }>();

    records.forEach((rec) => {
      if (rec.status === 'PRESENT') present++;
      else if (rec.status === 'ABSENT') absent++;
      else if (rec.status === 'LATE') late++;
      else if (rec.status === 'EXCUSED') excused++;

      const dateStr = rec.attendanceDate.toISOString().split('T')[0];
      if (!dailyTrendsMap.has(dateStr)) {
        dailyTrendsMap.set(dateStr, { present: 0, total: 0 });
      }
      const dayStats = dailyTrendsMap.get(dateStr)!;
      dayStats.total++;
      if (rec.status === 'PRESENT' || rec.status === 'LATE' || rec.status === 'EXCUSED') {
        dayStats.present++;
      }
    });

    const total = present + absent + late + excused;
    const presentPercentage = total > 0 ? ((present + late + excused) / total) * 100 : 100;

    const trends = Array.from(dailyTrendsMap.entries())
      .map(([dateStr, stats]) => ({
        date: dateStr,
        attendanceRate: stats.total > 0 ? Math.round((stats.present / stats.total) * 1000) / 10 : 100,
      }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    return {
      dateFrom: dateFrom.toISOString().split('T')[0],
      dateTo: dateTo.toISOString().split('T')[0],
      totalRecords: total,
      presentCount: present,
      absentCount: absent,
      lateCount: late,
      excusedCount: excused,
      attendancePercentage: Math.round(presentPercentage * 10) / 10,
      trends,
    };
  }

  async getClassComparison(dateFromStr?: string, dateToStr?: string) {
    const { dateFrom, dateTo } = this.getDefaultDateRange(dateFromStr, dateToStr);

    const classes = await this.prisma.class.findMany({
      where: { deletedAt: null, isActive: true },
    });

    const comparisonList = [];

    for (const cls of classes) {
      const records = await this.prisma.studentAttendance.findMany({
        where: {
          classId: cls.id,
          attendanceDate: {
            gte: dateFrom,
            lte: dateTo,
          },
        },
      });

      let present = 0;
      let absent = 0;
      let late = 0;
      let excused = 0;

      records.forEach((rec) => {
        if (rec.status === 'PRESENT') present++;
        else if (rec.status === 'ABSENT') absent++;
        else if (rec.status === 'LATE') late++;
        else if (rec.status === 'EXCUSED') excused++;
      });

      const total = present + absent + late + excused;
      const attended = present + late + excused;
      const percentage = total > 0 ? (attended / total) * 100 : 100;

      comparisonList.push({
        classId: cls.id,
        className: cls.name,
        totalRecords: total,
        presentCount: present + late + excused,
        absentCount: absent,
        attendancePercentage: Math.round(percentage * 10) / 10,
      });
    }

    return comparisonList.sort((a, b) => b.attendancePercentage - a.attendancePercentage);
  }

  async getStudentAnalytics(
    studentId: number,
    dateFromStr?: string,
    dateToStr?: string,
    currentUser?: any,
  ) {
    // 1. RBAC check (same as student report)
    const student = await this.prisma.studentProfile.findUnique({
      where: { id: studentId, deletedAt: null },
      include: { section: true },
    });
    if (!student) {
      throw new NotFoundException(`Student profile with ID ${studentId} not found.`);
    }

    const roleName = currentUser?.role?.name;
    if (roleName === 'STUDENT' && student.userId !== currentUser.id) {
      throw new ForbiddenException('Access denied: You can only view your own analytics.');
    } else if (roleName === 'PARENT') {
      const parent = await this.prisma.parentProfile.findUnique({
        where: { userId: currentUser.id },
      });
      const isLinked = await this.prisma.parentStudent.findUnique({
        where: {
          parentId_studentId: {
            parentId: parent?.id || 0,
            studentId,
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

    const { dateFrom, dateTo } = this.getDefaultDateRange(dateFromStr, dateToStr);

    const records = await this.prisma.studentAttendance.findMany({
      where: {
        studentId,
        attendanceDate: {
          gte: dateFrom,
          lte: dateTo,
        },
      },
      orderBy: { attendanceDate: 'asc' },
    });

    let present = 0;
    let absent = 0;
    let late = 0;
    let excused = 0;

    const trends = records.map((rec) => {
      if (rec.status === 'PRESENT') present++;
      else if (rec.status === 'ABSENT') absent++;
      else if (rec.status === 'LATE') late++;
      else if (rec.status === 'EXCUSED') excused++;

      return {
        date: rec.attendanceDate.toISOString().split('T')[0],
        status: rec.status,
      };
    });

    return {
      studentId,
      dateFrom: dateFrom.toISOString().split('T')[0],
      dateTo: dateTo.toISOString().split('T')[0],
      distribution: {
        PRESENT: present,
        ABSENT: absent,
        LATE: late,
        EXCUSED: excused,
      },
      trends,
    };
  }

  async getTeacherAnalytics(
    teacherId: number,
    dateFromStr?: string,
    dateToStr?: string,
    currentUser?: any,
  ) {
    const teacher = await this.prisma.teacherProfile.findUnique({
      where: { id: teacherId, deletedAt: null },
    });
    if (!teacher) {
      throw new NotFoundException(`Teacher profile with ID ${teacherId} not found.`);
    }

    const roleName = currentUser?.role?.name;
    if (roleName === 'TEACHER' && teacher.userId !== currentUser.id) {
      throw new ForbiddenException('Access denied: You can only view your own analytics.');
    } else if (roleName !== 'ADMIN' && roleName !== 'TEACHER') {
      throw new ForbiddenException('Access denied: Insufficient privileges.');
    }

    const { dateFrom, dateTo } = this.getDefaultDateRange(dateFromStr, dateToStr);

    const records = await this.prisma.teacherAttendance.findMany({
      where: {
        teacherId,
        attendanceDate: {
          gte: dateFrom,
          lte: dateTo,
        },
      },
      orderBy: { attendanceDate: 'asc' },
    });

    let present = 0;
    let absent = 0;
    let late = 0;
    let excused = 0;

    const trends = records.map((rec) => {
      if (rec.status === 'PRESENT') present++;
      else if (rec.status === 'ABSENT') absent++;
      else if (rec.status === 'LATE') late++;
      else if (rec.status === 'EXCUSED') excused++;

      return {
        date: rec.attendanceDate.toISOString().split('T')[0],
        status: rec.status,
      };
    });

    return {
      teacherId,
      dateFrom: dateFrom.toISOString().split('T')[0],
      dateTo: dateTo.toISOString().split('T')[0],
      distribution: {
        PRESENT: present,
        ABSENT: absent,
        LATE: late,
        EXCUSED: excused,
      },
      trends,
    };
  }
}
