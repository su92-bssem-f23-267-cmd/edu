import { Injectable, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { GlobalSearchDto } from './dto/global-search.dto';

export interface SearchResultItem {
  type: 'student' | 'teacher' | 'class' | 'subject' | 'invoice';
  id: number;
  title: string;
  subtitle?: string;
}

@Injectable()
export class SearchService {
  constructor(private readonly prisma: PrismaService) {}

  async globalSearch(queryDto: GlobalSearchDto, currentUser: any): Promise<SearchResultItem[]> {
    const { q, limit = 10 } = queryDto;
    const roleName = currentUser.role?.name;

    const results: SearchResultItem[] = [];

    // Helper arrays for RBAC filtering
    let allowedStudentIds: number[] | null = null;
    let allowedClassIds: number[] | null = null;
    let allowedSubjectIds: number[] | null = null;
    let allowedTeacherIds: number[] | null = null;
    let canSearchInvoices = false;
    let allowedInvoiceStudentIds: number[] | null = null;

    if (roleName === 'ADMIN') {
      // Admin can search anything
      canSearchInvoices = true;
    } else if (roleName === 'TEACHER') {
      // Find teacher assignments
      const teacher = await this.prisma.teacherProfile.findUnique({
        where: { userId: currentUser.id },
      });
      if (teacher) {
        const assignments = await this.prisma.teacherAssignment.findMany({
          where: { teacherId: teacher.id },
        });
        allowedClassIds = [...new Set(assignments.map((a) => a.classId))];
        allowedSubjectIds = [...new Set(assignments.map((a) => a.subjectId))];

        // Allowed students are those in the teacher's classes
        const classStudents = await this.prisma.studentProfile.findMany({
          where: { classId: { in: allowedClassIds }, deletedAt: null },
          select: { id: true },
        });
        allowedStudentIds = classStudents.map((s) => s.id);
      }
    } else if (roleName === 'STUDENT') {
      const student = await this.prisma.studentProfile.findUnique({
        where: { userId: currentUser.id },
      });
      if (student) {
        allowedStudentIds = [student.id];
        allowedClassIds = [student.classId];

        // Find subjects in student's class
        const timetables = await this.prisma.timetable.findMany({
          where: { classId: student.classId, deletedAt: null },
        });
        allowedSubjectIds = [...new Set(timetables.map((t) => t.subjectId))];

        // Find teachers of those timetables
        allowedTeacherIds = [...new Set(timetables.map((t) => t.teacherId))];

        canSearchInvoices = true;
        allowedInvoiceStudentIds = [student.id];
      }
    } else if (roleName === 'PARENT') {
      const parent = await this.prisma.parentProfile.findUnique({
        where: { userId: currentUser.id },
      });
      if (parent) {
        const connections = await this.prisma.parentStudent.findMany({
          where: { parentId: parent.id },
          include: { student: true },
        });
        const childStudentIds = connections.map((c) => c.studentId);
        const childClassIds = connections.map((c) => c.student.classId);

        allowedStudentIds = childStudentIds;
        allowedClassIds = childClassIds;

        // Find subjects of children's classes
        const timetables = await this.prisma.timetable.findMany({
          where: { classId: { in: childClassIds }, deletedAt: null },
        });
        allowedSubjectIds = [...new Set(timetables.map((t) => t.subjectId))];
        allowedTeacherIds = [...new Set(timetables.map((t) => t.teacherId))];

        canSearchInvoices = true;
        allowedInvoiceStudentIds = childStudentIds;
      }
    }

    // 1. Search Students
    if (allowedStudentIds === null || allowedStudentIds.length > 0) {
      const studentWhere: any = {
        deletedAt: null,
        OR: [
          { rollNumber: { contains: q, mode: 'insensitive' } },
          { admissionNumber: { contains: q, mode: 'insensitive' } },
          { user: { firstName: { contains: q, mode: 'insensitive' } } },
          { user: { lastName: { contains: q, mode: 'insensitive' } } },
        ],
      };
      if (allowedStudentIds !== null) {
        studentWhere.id = { in: allowedStudentIds };
      }

      const students = await this.prisma.studentProfile.findMany({
        where: studentWhere,
        take: limit,
        include: { user: true, class: true },
      });

      students.forEach((s) => {
        results.push({
          type: 'student',
          id: s.id,
          title: `${s.user.firstName} ${s.user.lastName}`,
          subtitle: `Roll: ${s.rollNumber} | Class: ${s.class.name}`,
        });
      });
    }

    // 2. Search Teachers
    if (allowedTeacherIds === null || allowedTeacherIds.length > 0) {
      const teacherWhere: any = {
        deletedAt: null,
        OR: [
          { employeeId: { contains: q, mode: 'insensitive' } },
          { qualification: { contains: q, mode: 'insensitive' } },
          { user: { firstName: { contains: q, mode: 'insensitive' } } },
          { user: { lastName: { contains: q, mode: 'insensitive' } } },
        ],
      };
      if (allowedTeacherIds !== null) {
        teacherWhere.id = { in: allowedTeacherIds };
      }

      const teachers = await this.prisma.teacherProfile.findMany({
        where: teacherWhere,
        take: limit,
        include: { user: true },
      });

      teachers.forEach((t) => {
        results.push({
          type: 'teacher',
          id: t.id,
          title: `${t.user.firstName} ${t.user.lastName}`,
          subtitle: `Emp ID: ${t.employeeId} | ${t.qualification}`,
        });
      });
    }

    // 3. Search Classes
    if (allowedClassIds === null || allowedClassIds.length > 0) {
      const classWhere: any = {
        deletedAt: null,
        name: { contains: q, mode: 'insensitive' },
      };
      if (allowedClassIds !== null) {
        classWhere.id = { in: allowedClassIds };
      }

      const classes = await this.prisma.class.findMany({
        where: classWhere,
        take: limit,
      });

      classes.forEach((c) => {
        results.push({
          type: 'class',
          id: c.id,
          title: c.name,
          subtitle: c.description || 'No description',
        });
      });
    }

    // 4. Search Subjects
    if (allowedSubjectIds === null || allowedSubjectIds.length > 0) {
      const subjectWhere: any = {
        deletedAt: null,
        OR: [
          { name: { contains: q, mode: 'insensitive' } },
          { code: { contains: q, mode: 'insensitive' } },
        ],
      };
      if (allowedSubjectIds !== null) {
        subjectWhere.id = { in: allowedSubjectIds };
      }

      const subjects = await this.prisma.subject.findMany({
        where: subjectWhere,
        take: limit,
      });

      subjects.forEach((s) => {
        results.push({
          type: 'subject',
          id: s.id,
          title: `${s.name} (${s.code})`,
          subtitle: s.description || 'No description',
        });
      });
    }

    // 5. Search Invoices
    if (canSearchInvoices) {
      const invoiceWhere: any = {
        deletedAt: null,
        OR: [
          { invoiceNumber: { contains: q, mode: 'insensitive' } },
          { title: { contains: q, mode: 'insensitive' } },
        ],
      };
      if (allowedInvoiceStudentIds !== null) {
        invoiceWhere.studentId = { in: allowedInvoiceStudentIds };
      }

      const invoices = await this.prisma.invoice.findMany({
        where: invoiceWhere,
        take: limit,
        include: {
          student: {
            include: { user: true },
          },
        },
      });

      invoices.forEach((inv) => {
        results.push({
          type: 'invoice',
          id: inv.id,
          title: `${inv.invoiceNumber}: ${inv.title}`,
          subtitle: `Billed to: ${inv.student.user.firstName} ${inv.student.user.lastName} | Total: $${inv.amount}`,
        });
      });
    }

    return results;
  }
}
