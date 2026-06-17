import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ScheduleAnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async getTeacherWorkload() {
    const teachers = await this.prisma.teacherProfile.findMany({
      where: { deletedAt: null },
      include: {
        user: true,
        timetables: {
          where: { deletedAt: null, isActive: true },
        },
      },
    });

    return teachers.map((t) => ({
      teacherId: t.id,
      uuid: t.uuid,
      teacherName: `${t.user.firstName} ${t.user.lastName}`,
      employeeId: t.employeeId,
      weeklySchedulesCount: t.timetables.length,
    }));
  }

  async getClassUtilization() {
    const sections = await this.prisma.section.findMany({
      where: { deletedAt: null, isActive: true },
      include: {
        class: true,
        timetables: {
          where: { deletedAt: null, isActive: true },
        },
      },
    });

    const maxWeeklySlots = 35; // e.g. 7 days * 5 slots/day

    return sections.map((sec) => {
      const booked = sec.timetables.length;
      const rate = maxWeeklySlots > 0 ? (booked / maxWeeklySlots) * 100 : 0;

      return {
        classId: sec.classId,
        className: sec.class.name,
        sectionId: sec.id,
        sectionName: sec.name,
        slotsBooked: booked,
        maxWeeklySlots,
        utilizationRate: Math.round(rate * 10) / 10,
      };
    });
  }

  async getSubjectDistribution() {
    const subjects = await this.prisma.subject.findMany({
      where: { deletedAt: null, isActive: true },
      include: {
        timetables: {
          where: { deletedAt: null, isActive: true },
        },
      },
    });

    return subjects.map((sub) => ({
      subjectId: sub.id,
      uuid: sub.uuid,
      subjectName: sub.name,
      subjectCode: sub.code,
      totalWeeklySlots: sub.timetables.length,
    }));
  }
}
