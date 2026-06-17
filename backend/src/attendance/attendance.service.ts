import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AttendanceService {
  constructor(private readonly prisma: PrismaService) {}

  private normalizeDate(dateStr: string): Date {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) {
      throw new BadRequestException(`Invalid date format: ${dateStr}`);
    }
    date.setUTCHours(0, 0, 0, 0);
    return date;
  }

  async getDashboardStats(dateStr?: string) {
    const date = dateStr ? this.normalizeDate(dateStr) : new Date();
    date.setUTCHours(0, 0, 0, 0);

    // 1. Student stats for today
    const totalStudents = await this.prisma.studentProfile.count({
      where: { deletedAt: null, isActive: true },
    });
    const studentRecords = await this.prisma.studentAttendance.findMany({
      where: { attendanceDate: date },
    });
    let studentPresent = 0;
    let studentAbsent = 0;
    studentRecords.forEach((r) => {
      if (r.status === 'PRESENT' || r.status === 'LATE' || r.status === 'EXCUSED') {
        studentPresent++;
      } else {
        studentAbsent++;
      }
    });

    // 2. Teacher stats for today
    const totalTeachers = await this.prisma.teacherProfile.count({
      where: { deletedAt: null },
    });
    const teacherRecords = await this.prisma.teacherAttendance.findMany({
      where: { attendanceDate: date },
    });
    let teacherPresent = 0;
    let teacherAbsent = 0;
    teacherRecords.forEach((r) => {
      if (r.status === 'PRESENT' || r.status === 'LATE' || r.status === 'EXCUSED') {
        teacherPresent++;
      } else {
        teacherAbsent++;
      }
    });

    // 3. Pending leave requests count
    const pendingLeaves = await this.prisma.leaveRequest.count({
      where: { status: 'PENDING' },
    });

    // 4. Counts of academic entities
    const totalClasses = await this.prisma.class.count({
      where: { deletedAt: null, isActive: true },
    });
    const totalSections = await this.prisma.section.count({
      where: { deletedAt: null, isActive: true },
    });

    return {
      date: date.toISOString().split('T')[0],
      counts: {
        classes: totalClasses,
        sections: totalSections,
        students: totalStudents,
        teachers: totalTeachers,
      },
      studentsAttendance: {
        total: totalStudents,
        marked: studentRecords.length,
        present: studentPresent,
        absent: studentAbsent,
        rate: totalStudents > 0 ? Math.round((studentPresent / totalStudents) * 1000) / 10 : 100,
      },
      teachersAttendance: {
        total: totalTeachers,
        marked: teacherRecords.length,
        present: teacherPresent,
        absent: teacherAbsent,
        rate: totalTeachers > 0 ? Math.round((teacherPresent / totalTeachers) * 1000) / 10 : 100,
      },
      pendingLeaveRequests: pendingLeaves,
    };
  }
}
