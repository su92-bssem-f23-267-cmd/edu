import { Injectable, NotFoundException, ConflictException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateStudentDto } from './dto/create-student.dto';
import { UpdateStudentDto } from './dto/update-student.dto';
import { StudentQueryDto } from './dto/student-query.dto';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class StudentsService {
  constructor(private prisma: PrismaService) {}

  async create(createStudentDto: any) {
    let { 
      userId, 
      rollNumber, 
      admissionNumber, 
      classId, 
      sectionId, 
      dateOfBirth, 
      admissionDate,
      name,
      email,
      section,
      contactNumber,
      parentId,
      ...rest 
    } = createStudentDto;

    // Convert classId to number if string
    if (typeof classId === 'string') {
      classId = parseInt(classId, 10);
    }
    // Convert parentId to number if string
    if (typeof parentId === 'string') {
      parentId = parseInt(parentId, 10);
    }

    // 1. Resolve or create user if userId is missing
    if (!userId) {
      // Find role
      const studentRole = await this.prisma.role.findUnique({
        where: { name: 'STUDENT' },
      });
      if (!studentRole) {
        throw new NotFoundException('STUDENT role not found.');
      }

      if (!email) {
        email = `student_${Date.now()}@school.com`;
      }

      const existingUser = await this.prisma.user.findUnique({
        where: { email },
      });

      if (existingUser) {
        userId = existingUser.id;
      } else {
        const hashedPassword = await bcrypt.hash('12345678', 12);
        const [firstName = '', ...lastNameArr] = (name || '').split(' ');
        const lastName = lastNameArr.join(' ');
        const newUser = await this.prisma.user.create({
          data: {
            email,
            password: hashedPassword,
            firstName: firstName || 'Student',
            lastName: lastName || 'User',
            phoneNumber: contactNumber || null,
            roleId: studentRole.id,
            isActive: true,
            isEmailVerified: true,
          },
        });
        userId = newUser.id;
      }
    } else {
      // Check user exists and has STUDENT role
      const user = await this.prisma.user.findFirst({
        where: { id: userId },
        include: { role: true },
      });
      if (!user) {
        throw new NotFoundException(`User with ID ${userId} not found.`);
      }
      if (user.role.name !== 'STUDENT') {
        throw new BadRequestException(`User with ID ${userId} does not have the STUDENT role.`);
      }
    }

    // 2. Check 1-to-1 profile constraint
    const existingProfile = await this.prisma.studentProfile.findUnique({
      where: { userId },
    });
    if (existingProfile) {
      throw new ConflictException(`Student profile already exists for user ID ${userId}.`);
    }

    // 3. Verify Class and Section exist
    const classRecord = await this.prisma.class.findFirst({ where: { id: classId, deletedAt: null } });
    if (!classRecord) throw new NotFoundException(`Class with ID ${classId} not found.`);

    // If sectionId is missing but section name string is provided, look it up or create it
    if (!sectionId && section) {
      let secRecord = await this.prisma.section.findFirst({
        where: { classId, name: { equals: section, mode: 'insensitive' }, deletedAt: null },
      });
      if (!secRecord) {
        secRecord = await this.prisma.section.create({
          data: {
            classId,
            name: section.toUpperCase(),
            isActive: true,
          },
        });
      }
      sectionId = secRecord.id;
    }

    const sectionRecord = await this.prisma.section.findFirst({ where: { id: sectionId, deletedAt: null } });
    if (!sectionRecord) throw new NotFoundException(`Section with ID ${sectionId} not found.`);

    if (sectionRecord.classId !== classId) {
      throw new BadRequestException(`Section with ID ${sectionId} does not belong to Class with ID ${classId}.`);
    }

    // 4. Generate unique admissionNumber if missing
    if (!admissionNumber) {
      admissionNumber = `ADM${Date.now()}`;
    }

    // Check global uniqueness of admissionNumber
    const existingAdm = await this.prisma.studentProfile.findUnique({
      where: { admissionNumber },
    });
    if (existingAdm) {
      throw new ConflictException(`Admission number "${admissionNumber}" is already in use.`);
    }

    // 5. Check uniqueness of rollNumber within this section
    const existingRoll = await this.prisma.studentProfile.findUnique({
      where: {
        sectionId_rollNumber: {
          sectionId,
          rollNumber,
        },
      },
    });
    if (existingRoll) {
      throw new ConflictException(`Roll number "${rollNumber}" already exists in Section ID ${sectionId}.`);
    }

    const studentProfile = await this.prisma.studentProfile.create({
      data: {
        userId,
        rollNumber,
        admissionNumber,
        classId,
        sectionId,
        dateOfBirth: new Date(dateOfBirth),
        admissionDate: new Date(admissionDate),
        ...rest,
      },
      include: {
        class: true,
        section: true,
        user: true,
      },
    });

    // Link parent if parentId is provided
    if (parentId) {
      await this.prisma.parentStudent.create({
        data: {
          parentId,
          studentId: studentProfile.id,
          relationship: 'Guardian',
          isPrimaryGuardian: true,
        },
      }).catch(() => {});
    }

    return studentProfile;
  }

  async findAll(query: StudentQueryDto, user: any) {
    const { page = 1, limit = 10, search, sortBy, sortOrder, classId, sectionId, gender, isActive } = query;
    const skip = (page - 1) * limit;

    const where: any = {
      deletedAt: null,
    };

    // Filters
    if (classId) where.classId = typeof classId === 'string' ? parseInt(classId, 10) : classId;
    if (sectionId) where.sectionId = typeof sectionId === 'string' ? parseInt(sectionId, 10) : sectionId;
    if (gender) where.gender = gender;
    if (isActive !== undefined) {
      where.isActive = isActive === 'true' || isActive === '1';
    }

    // Search
    if (search) {
      where.OR = [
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
      ];
    }

    // RBAC Filter logic
    if (user.role && user.role.name === 'STUDENT') {
      where.userId = user.id;
    } else if (user.role && user.role.name === 'PARENT') {
      const parentProfile = await this.prisma.parentProfile.findUnique({
        where: { userId: user.id },
      });
      if (!parentProfile) {
        throw new ForbiddenException('Access denied: Parent profile not found.');
      }
      where.parents = {
        some: {
          parentId: parentProfile.id,
        },
      };
    } else if (user.role && user.role.name === 'TEACHER') {
      const teacherProfile = await this.prisma.teacherProfile.findUnique({
        where: { userId: user.id },
      });
      if (!teacherProfile) {
        throw new ForbiddenException('Access denied: Teacher profile not found.');
      }
      where.OR = [
        {
          section: { classTeacherId: teacherProfile.id },
        },
        {
          section: {
            assignments: {
              some: {
                teacherId: teacherProfile.id,
                deletedAt: null,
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
      this.prisma.studentProfile.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        include: {
          user: true,
          class: true,
          section: true,
          parents: true,
        },
      }),
      this.prisma.studentProfile.count({ where }),
    ]);

    const data = items.map((st: any) => ({
      id: st.id,
      uuid: st.uuid,
      rollNumber: st.rollNumber,
      admissionNumber: st.admissionNumber,
      gender: st.gender,
      dateOfBirth: st.dateOfBirth,
      admissionDate: st.admissionDate,
      address: st.address,
      profileImage: st.profileImage || st.profilePicture || null,
      profilePicture: st.profileImage || st.profilePicture || null,
      isActive: st.isActive,
      status: st.isActive ? 'Active' : 'Inactive',
      firstName: st.user.firstName,
      lastName: st.user.lastName,
      name: `${st.user.firstName} ${st.user.lastName}`,
      email: st.user.email,
      classId: st.classId,
      className: st.class.name,
      sectionId: st.sectionId,
      sectionName: st.section.name,
      section: st.section.name,
      parentId: st.parents?.[0]?.parentId || null,
    }));

    return {
      items: data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: number, user: any) {
    const student = await this.prisma.studentProfile.findFirst({
      where: { id, deletedAt: null },
      include: {
        user: true,
        class: true,
        section: true,
        parents: {
          include: {
            parent: {
              include: { user: true },
            },
          },
        },
      },
    });

    if (!student) {
      throw new NotFoundException(`Student profile with ID ${id} not found.`);
    }

    // RBAC validation
    if (user.role && user.role.name === 'STUDENT' && student.userId !== user.id) {
      throw new ForbiddenException('Access denied: You can only view your own profile.');
    }
    if (user.role && user.role.name === 'PARENT') {
      const parentProfile = await this.prisma.parentProfile.findUnique({
        where: { userId: user.id },
      });
      const isLinked = student.parents.some((p: any) => p.parentId === parentProfile?.id);
      if (!isLinked) {
        throw new ForbiddenException('Access denied: This student is not linked to your account.');
      }
    }
    if (user.role && user.role.name === 'TEACHER') {
      const teacherProfile = await this.prisma.teacherProfile.findUnique({
        where: { userId: user.id },
      });
      if (!teacherProfile) {
        throw new ForbiddenException('Access denied: Teacher profile not found.');
      }
      const hasAccess =
        student.section.classTeacherId === teacherProfile.id ||
        (await this.prisma.teacherAssignment.findFirst({
          where: {
            teacherId: teacherProfile.id,
            classId: student.classId,
            sectionId: student.sectionId,
            deletedAt: null,
          },
        })) !== null;

      if (!hasAccess) {
        throw new ForbiddenException('Access denied: You are not assigned to this student\'s class/section.');
      }
    }

    return {
      id: student.id,
      uuid: student.uuid,
      rollNumber: student.rollNumber,
      admissionNumber: student.admissionNumber,
      gender: student.gender,
      dateOfBirth: student.dateOfBirth,
      admissionDate: student.admissionDate,
      address: student.address,
      profileImage: student.profileImage || 'placeholder_student.png',
      isActive: student.isActive,
      status: student.isActive ? 'Active' : 'Inactive',
      firstName: student.user.firstName,
      lastName: student.user.lastName,
      email: student.user.email,
      classId: student.classId,
      className: student.class.name,
      sectionId: student.sectionId,
      sectionName: student.section.name,
      parents: student.parents.map((p: any) => ({
        id: p.parent.id,
        relationship: p.relationship,
        isPrimaryGuardian: p.isPrimaryGuardian,
        firstName: p.parent.user.firstName,
        lastName: p.parent.user.lastName,
        phoneNumber: p.parent.user.phoneNumber,
      })),
    };
  }

  async update(id: number, updateStudentDto: UpdateStudentDto) {
    const student = await this.prisma.studentProfile.findFirst({
      where: { id, deletedAt: null },
    });
    if (!student) {
      throw new NotFoundException(`Student profile with ID ${id} not found.`);
    }

    const classId = updateStudentDto.classId || student.classId;
    const sectionId = updateStudentDto.sectionId || student.sectionId;
    const rollNumber = updateStudentDto.rollNumber || student.rollNumber;
    const admissionNumber = updateStudentDto.admissionNumber || student.admissionNumber;

    // Verify class and section
    if (updateStudentDto.classId || updateStudentDto.sectionId) {
      const classRecord = await this.prisma.class.findFirst({ where: { id: classId, deletedAt: null } });
      if (!classRecord) throw new NotFoundException(`Class with ID ${classId} not found.`);

      const sectionRecord = await this.prisma.section.findFirst({ where: { id: sectionId, deletedAt: null } });
      if (!sectionRecord) throw new NotFoundException(`Section with ID ${sectionId} not found.`);

      if (sectionRecord.classId !== classId) {
        throw new BadRequestException(`Section with ID ${sectionId} does not belong to Class with ID ${classId}.`);
      }
    }

    // Check unique admissionNumber
    if (updateStudentDto.admissionNumber) {
      const existingAdm = await this.prisma.studentProfile.findUnique({
        where: { admissionNumber },
      });
      if (existingAdm && existingAdm.id !== id) {
        throw new ConflictException(`Admission number "${admissionNumber}" is already in use.`);
      }
    }

    // Check unique rollNumber in section
    if (updateStudentDto.rollNumber || updateStudentDto.sectionId) {
      const existingRoll = await this.prisma.studentProfile.findUnique({
        where: {
          sectionId_rollNumber: {
            sectionId,
            rollNumber,
          },
        },
      });
      if (existingRoll && existingRoll.id !== id) {
        throw new ConflictException(`Roll number "${rollNumber}" already exists in Section ID ${sectionId}.`);
      }
    }

    const data: any = { ...updateStudentDto };
    if (updateStudentDto.dateOfBirth) data.dateOfBirth = new Date(updateStudentDto.dateOfBirth);
    if (updateStudentDto.admissionDate) data.admissionDate = new Date(updateStudentDto.admissionDate);

    await this.prisma.studentProfile.update({
      where: { id },
      data,
    });

    return this.findOne(id, { role: { name: 'ADMIN' } });
  }

  async remove(id: number) {
    const student = await this.prisma.studentProfile.findFirst({
      where: { id, deletedAt: null },
    });
    if (!student) {
      throw new NotFoundException(`Student profile with ID ${id} not found.`);
    }

    await this.prisma.studentProfile.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
    return { id, deleted: true };
  }

  async updateStatus(id: number, isActive: boolean) {
    const student = await this.prisma.studentProfile.findFirst({
      where: { id, deletedAt: null },
    });
    if (!student) {
      throw new NotFoundException(`Student profile with ID ${id} not found.`);
    }

    return this.prisma.studentProfile.update({
      where: { id },
      data: { isActive },
    });
  }
}
