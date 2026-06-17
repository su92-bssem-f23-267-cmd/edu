import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AttendanceReportsService {
  constructor(private readonly prisma: PrismaService) {}

  private normalizeDate(dateStr: string): Date {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) {
      throw new BadRequestException(`Invalid date format: ${dateStr}`);
    }
    date.setUTCHours(0, 0, 0, 0);
    return date;
  }

  async getDailyReport(dateStr: string, classId?: number, sectionId?: number) {
    const date = dateStr ? this.normalizeDate(dateStr) : new Date();
    date.setUTCHours(0, 0, 0, 0);

    const studentWhere: any = { deletedAt: null, isActive: true };
    if (classId) studentWhere.classId = classId;
    if (sectionId) studentWhere.sectionId = sectionId;

    const totalStudents = await this.prisma.studentProfile.count({
      where: studentWhere,
    });

    const attendanceWhere: any = { attendanceDate: date };
    if (classId) attendanceWhere.classId = classId;
    if (sectionId) attendanceWhere.sectionId = sectionId;

    const records = await this.prisma.studentAttendance.findMany({
      where: attendanceWhere,
    });

    let presentCount = 0;
    let absentCount = 0;
    let lateCount = 0;
    let excusedCount = 0;

    records.forEach((record) => {
      if (record.status === 'PRESENT') presentCount++;
      else if (record.status === 'ABSENT') absentCount++;
      else if (record.status === 'LATE') lateCount++;
      else if (record.status === 'EXCUSED') excusedCount++;
    });

    // Any student without record is technically "unmarked"
    const unmarkedCount = Math.max(
      0,
      totalStudents - (presentCount + absentCount + lateCount + excusedCount),
    );

    return {
      date: date.toISOString().split('T')[0],
      totalStudents,
      presentCount,
      absentCount,
      lateCount,
      excusedCount,
      unmarkedCount,
    };
  }

  async getMonthlyReport(
    year: number,
    month: number,
    classId?: number,
    sectionId?: number,
  ) {
    const startDate = new Date(Date.UTC(year, month - 1, 1));
    const endDate = new Date(Date.UTC(year, month, 0, 23, 59, 59, 999));

    const studentWhere: any = { deletedAt: null, isActive: true };
    if (classId) studentWhere.classId = classId;
    if (sectionId) studentWhere.sectionId = sectionId;

    const students = await this.prisma.studentProfile.findMany({
      where: studentWhere,
      include: { user: true, class: true, section: true },
    });

    const attendanceWhere: any = {
      attendanceDate: {
        gte: startDate,
        lte: endDate,
      },
    };
    if (classId) attendanceWhere.classId = classId;
    if (sectionId) attendanceWhere.sectionId = sectionId;

    const records = await this.prisma.studentAttendance.findMany({
      where: attendanceWhere,
    });

    // Group records by date to get daily trends
    const trendsMap = new Map<string, any>();
    records.forEach((rec) => {
      const dateStr = rec.attendanceDate.toISOString().split('T')[0];
      if (!trendsMap.has(dateStr)) {
        trendsMap.set(dateStr, {
          date: dateStr,
          present: 0,
          absent: 0,
          late: 0,
          excused: 0,
        });
      }
      const dayStats = trendsMap.get(dateStr);
      if (rec.status === 'PRESENT') dayStats.present++;
      else if (rec.status === 'ABSENT') dayStats.absent++;
      else if (rec.status === 'LATE') dayStats.late++;
      else if (rec.status === 'EXCUSED') dayStats.excused++;
    });

    const monthlyTrends = Array.from(trendsMap.values()).sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
    );

    // Group records by studentId to get student breakdown
    const studentRecordsMap = new Map<number, any[]>();
    records.forEach((rec) => {
      if (!studentRecordsMap.has(rec.studentId)) {
        studentRecordsMap.set(rec.studentId, []);
      }
      studentRecordsMap.get(rec.studentId)?.push(rec);
    });

    let overallTotalDays = 0;
    let overallAttendedDays = 0;

    const studentBreakdown = students.map((st) => {
      const studentRecs = studentRecordsMap.get(st.id) || [];
      let present = 0;
      let absent = 0;
      let late = 0;
      let excused = 0;

      studentRecs.forEach((r) => {
        if (r.status === 'PRESENT') present++;
        else if (r.status === 'ABSENT') absent++;
        else if (r.status === 'LATE') late++;
        else if (r.status === 'EXCUSED') excused++;
      });

      const total = present + absent + late + excused;
      const attended = present + late + excused;
      const percentage = total > 0 ? (attended / total) * 100 : 100;

      overallTotalDays += total;
      overallAttendedDays += attended;

      return {
        studentId: st.id,
        uuid: st.uuid,
        firstName: st.user.firstName,
        lastName: st.user.lastName,
        rollNumber: st.rollNumber,
        admissionNumber: st.admissionNumber,
        className: st.class.name,
        sectionName: st.section.name,
        presentCount: present,
        absentCount: absent,
        lateCount: late,
        excusedCount: excused,
        totalDays: total,
        attendancePercentage: Math.round(percentage * 10) / 10,
      };
    });

    const overallPercentage =
      overallTotalDays > 0 ? (overallAttendedDays / overallTotalDays) * 100 : 100;

    return {
      year,
      month,
      attendancePercentage: Math.round(overallPercentage * 10) / 10,
      monthlyTrends,
      studentBreakdown,
    };
  }

  async getClassReport(classId: number, sectionId?: number, dateFromStr?: string, dateToStr?: string) {
    const where: any = {};
    if (classId) where.classId = classId;
    if (sectionId) where.sectionId = sectionId;

    if (dateFromStr || dateToStr) {
      where.attendanceDate = {};
      if (dateFromStr) where.attendanceDate.gte = this.normalizeDate(dateFromStr);
      if (dateToStr) where.attendanceDate.lte = this.normalizeDate(dateToStr);
    }

    const records = await this.prisma.studentAttendance.findMany({ where });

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

    return {
      classId,
      sectionId: sectionId || null,
      totalRecords: total,
      presentCount: present,
      absentCount: absent,
      lateCount: late,
      excusedCount: excused,
      attendancePercentage: Math.round(percentage * 10) / 10,
    };
  }

  async getStudentReport(
    studentId: number,
    dateFromStr?: string,
    dateToStr?: string,
    currentUser?: any,
  ) {
    // 1. RBAC check to verify that currentUser is authorized to query this student
    const student = await this.prisma.studentProfile.findUnique({
      where: { id: studentId, deletedAt: null },
      include: { user: true, class: true, section: true },
    });
    if (!student) {
      throw new NotFoundException(`Student profile with ID ${studentId} not found.`);
    }

    const roleName = currentUser?.role?.name;
    if (roleName === 'STUDENT' && student.userId !== currentUser.id) {
      throw new ForbiddenException(
        'Access denied: You can only view your own attendance reports.',
      );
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
          'Access denied: You are not assigned to this student\'s class/section.',
        );
      }
    }

    const where: any = { studentId };
    if (dateFromStr || dateToStr) {
      where.attendanceDate = {};
      if (dateFromStr) where.attendanceDate.gte = this.normalizeDate(dateFromStr);
      if (dateToStr) where.attendanceDate.lte = this.normalizeDate(dateToStr);
    }

    const records = await this.prisma.studentAttendance.findMany({
      where,
      orderBy: { attendanceDate: 'desc' },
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

    return {
      studentId,
      studentName: `${student.user.firstName} ${student.user.lastName}`,
      admissionNumber: student.admissionNumber,
      rollNumber: student.rollNumber,
      className: student.class.name,
      sectionName: student.section.name,
      totalDays: total,
      presentCount: present,
      absentCount: absent,
      lateCount: late,
      excusedCount: excused,
      attendancePercentage: Math.round(percentage * 10) / 10,
      records: records.map((r) => ({
        id: r.id,
        date: r.attendanceDate.toISOString().split('T')[0],
        status: r.status,
        remarks: r.remarks,
      })),
    };
  }

  async getTeacherReport(
    teacherId: number,
    dateFromStr?: string,
    dateToStr?: string,
    currentUser?: any,
  ) {
    const teacher = await this.prisma.teacherProfile.findUnique({
      where: { id: teacherId, deletedAt: null },
      include: { user: true },
    });
    if (!teacher) {
      throw new NotFoundException(`Teacher profile with ID ${teacherId} not found.`);
    }

    // RBAC validation
    const roleName = currentUser?.role?.name;
    if (roleName === 'TEACHER' && teacher.userId !== currentUser.id) {
      throw new ForbiddenException(
        'Access denied: You can only view your own attendance reports.',
      );
    } else if (roleName !== 'ADMIN' && roleName !== 'TEACHER') {
      throw new ForbiddenException('Access denied: Insufficient privileges.');
    }

    const where: any = { teacherId };
    if (dateFromStr || dateToStr) {
      where.attendanceDate = {};
      if (dateFromStr) where.attendanceDate.gte = this.normalizeDate(dateFromStr);
      if (dateToStr) where.attendanceDate.lte = this.normalizeDate(dateToStr);
    }

    const records = await this.prisma.teacherAttendance.findMany({
      where,
      orderBy: { attendanceDate: 'desc' },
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

    return {
      teacherId,
      teacherName: `${teacher.user.firstName} ${teacher.user.lastName}`,
      employeeId: teacher.employeeId,
      totalDays: total,
      presentCount: present,
      absentCount: absent,
      lateCount: late,
      excusedCount: excused,
      attendancePercentage: Math.round(percentage * 10) / 10,
      records: records.map((r) => ({
        id: r.id,
        date: r.attendanceDate.toISOString().split('T')[0],
        status: r.status,
        remarks: r.remarks,
      })),
    };
  }
}
