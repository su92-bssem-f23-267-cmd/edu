import { Injectable, NotFoundException, ConflictException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTeacherDto } from './dto/create-teacher.dto';
import { UpdateTeacherDto } from './dto/update-teacher.dto';
import { TeacherQueryDto } from './dto/teacher-query.dto';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class TeachersService {
  constructor(private prisma: PrismaService) {}

  async create(createTeacherDto: any) {
    let { userId, employeeId, joiningDate, dateOfBirth, name, email, phone, department, subjects, gender, profileImage, profilePicture, status, ...rest } = createTeacherDto;

    // 1. Resolve or create user if userId is missing
    if (!userId) {
      // Find role
      const teacherRole = await this.prisma.role.findUnique({
        where: { name: 'TEACHER' },
      });
      if (!teacherRole) {
        throw new NotFoundException('TEACHER role not found.');
      }

      if (!email) {
        email = `teacher_${Date.now()}@school.com`;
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
            firstName: firstName || 'Teacher',
            lastName: lastName || 'User',
            phoneNumber: phone || null,
            roleId: teacherRole.id,
            isActive: true,
            isEmailVerified: true,
          },
        });
        userId = newUser.id;
      }
    } else {
      // Check user exists and is TEACHER
      const user = await this.prisma.user.findFirst({
        where: { id: userId },
        include: { role: true },
      });
      if (!user) {
        throw new NotFoundException(`User with ID ${userId} not found.`);
      }
      if (user.role.name !== 'TEACHER') {
        throw new BadRequestException(`User with ID ${userId} does not have the TEACHER role.`);
      }
    }

    // 2. Check 1-to-1 profile constraint
    const existingProfile = await this.prisma.teacherProfile.findUnique({
      where: { userId },
    });
    if (existingProfile) {
      throw new ConflictException(`Teacher profile already exists for user ID ${userId}.`);
    }

    // 3. Check unique employeeId
    const existingEmp = await this.prisma.teacherProfile.findUnique({
      where: { employeeId },
    });
    if (existingEmp) {
      throw new ConflictException(`Employee ID "${employeeId}" is already in use.`);
    }

    const teacherProfile = await this.prisma.teacherProfile.create({
      data: {
        userId,
        employeeId,
        joiningDate: joiningDate ? new Date(joiningDate) : new Date(),
        dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : new Date('1990-01-01'),
        gender: gender ? (gender.charAt(0).toUpperCase() + gender.slice(1).toLowerCase()) : 'Other',
        profileImage: profileImage || profilePicture || null,
        ...rest,
      },
      include: {
        user: true,
      },
    });

    // Link subjects / assignments if provided
    if (subjects && Array.isArray(subjects) && subjects.length > 0) {
      // Loop over subjects and create assignments
      for (const subjectName of subjects) {
        // Resolve subject record or create it
        let subject = await this.prisma.subject.findFirst({
          where: { name: { equals: subjectName, mode: 'insensitive' }, deletedAt: null },
        });
        if (!subject) {
          subject = await this.prisma.subject.create({
            data: {
              name: subjectName,
              code: `SUB-${subjectName.toUpperCase().slice(0, 3)}-${Date.now().toString().slice(-4)}`,
              isActive: true,
            },
          });
        }

        const firstClass = await this.prisma.class.findFirst({ where: { deletedAt: null } });
        const firstSection = firstClass ? await this.prisma.section.findFirst({ where: { classId: firstClass.id, deletedAt: null } }) : null;
        
        if (firstClass && firstSection) {
          await this.prisma.teacherAssignment.create({
            data: {
              teacherId: teacherProfile.id,
              subjectId: subject.id,
              classId: firstClass.id,
              sectionId: firstSection.id,
              academicYear: '2026',
            }
          }).catch(() => {});
        }
      }
    }

    return this.findOne(teacherProfile.id, { role: { name: 'ADMIN' } });
  }

  async findAll(query: TeacherQueryDto, user: any) {
    const { page = 1, limit = 10, search, sortBy, sortOrder, qualification, isActive, subjectId } = query;
    const skip = (page - 1) * limit;

    const where: any = {
      deletedAt: null,
    };

    if (qualification) {
      where.qualification = {
        contains: qualification,
        mode: 'insensitive',
      };
    }

    if (isActive !== undefined) {
      const activeBool = isActive === 'true' || isActive === '1';
      where.user = {
        isActive: activeBool,
      };
    }

    if (subjectId) {
      where.assignments = {
        some: {
          subjectId,
          deletedAt: null,
        },
      };
    }

    if (search) {
      where.OR = [
        { employeeId: { contains: search, mode: 'insensitive' } },
        {
          user: {
            OR: [
              { firstName: { contains: search, mode: 'insensitive' } },
              { lastName: { contains: search, mode: 'insensitive' } },
              { email: { contains: search, mode: 'insensitive' } },
            ],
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
      this.prisma.teacherProfile.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        include: {
          user: true,
          assignments: {
            where: { deletedAt: null },
            include: { subject: true },
          },
        },
      }),
      this.prisma.teacherProfile.count({ where }),
    ]);

    const data = items.map((t: any) => {
      // Derive department from qualification dynamically
      let derivedDept = 'Science';
      const qualLower = (t.qualification || '').toLowerCase();
      if (qualLower.includes('math') || qualLower.includes('algebra')) {
        derivedDept = 'Mathematics';
      } else if (qualLower.includes('english') || qualLower.includes('lang') || qualLower.includes('literature')) {
        derivedDept = 'Languages';
      } else if (qualLower.includes('history') || qualLower.includes('social') || qualLower.includes('arts')) {
        derivedDept = 'Humanities';
      }

      // Collect subjects
      const subjectsList = Array.from(
        new Set(t.assignments.map((a: any) => a.subject.name))
      );

      return {
        id: t.id,
        uuid: t.uuid,
        employeeId: t.employeeId,
        qualification: t.qualification,
        joiningDate: t.joiningDate,
        gender: t.gender,
        dateOfBirth: t.dateOfBirth,
        address: t.address,
        profileImage: t.profileImage || t.profilePicture || null,
        profilePicture: t.profileImage || t.profilePicture || null,
        firstName: t.user.firstName,
        lastName: t.user.lastName,
        name: `${t.user.firstName} ${t.user.lastName}`,
        email: t.user.email,
        phone: t.user.phoneNumber || '',
        isActive: t.user.isActive,
        status: t.user.isActive ? 'Active' : 'Inactive',
        department: derivedDept,
        subjects: subjectsList,
      };
    });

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
    const teacher = await this.prisma.teacherProfile.findFirst({
      where: { id, deletedAt: null },
      include: {
        user: true,
        sectionsTaught: {
          where: { deletedAt: null },
          include: { class: true },
        },
        assignments: {
          where: { deletedAt: null },
          include: { subject: true, class: true, section: true },
        },
      },
    });

    if (!teacher) {
      throw new NotFoundException(`Teacher profile with ID ${id} not found.`);
    }

    // RBAC: Teachers can only view themselves
    if (user.role && user.role.name === 'TEACHER' && teacher.userId !== user.id) {
      throw new ForbiddenException('Access denied: You can only view your own profile.');
    }

    // Collect subjects
    const subjectsList = Array.from(
      new Set(teacher.assignments.map((a: any) => a.subject.name))
    );

    // Derive department
    let derivedDept = 'Science';
    const qualLower = (teacher.qualification || '').toLowerCase();
    if (qualLower.includes('math') || qualLower.includes('algebra')) {
      derivedDept = 'Mathematics';
    } else if (qualLower.includes('english') || qualLower.includes('lang') || qualLower.includes('literature')) {
      derivedDept = 'Languages';
    } else if (qualLower.includes('history') || qualLower.includes('social') || qualLower.includes('arts')) {
      derivedDept = 'Humanities';
    }

    return {
      id: teacher.id,
      uuid: teacher.uuid,
      employeeId: teacher.employeeId,
      qualification: teacher.qualification,
      joiningDate: teacher.joiningDate,
      gender: teacher.gender,
      dateOfBirth: teacher.dateOfBirth,
      address: teacher.address,
      profileImage: teacher.profileImage || 'placeholder_teacher.png',
      profilePicture: teacher.profileImage || 'placeholder_teacher.png',
      firstName: teacher.user.firstName,
      lastName: teacher.user.lastName,
      name: `${teacher.user.firstName} ${teacher.user.lastName}`,
      email: teacher.user.email,
      phone: teacher.user.phoneNumber || '',
      isActive: teacher.user.isActive,
      status: teacher.user.isActive ? 'Active' : 'Inactive',
      department: derivedDept,
      subjects: subjectsList,
      sectionsTaught: teacher.sectionsTaught.map((sec: any) => ({
        id: sec.id,
        name: sec.name,
        className: sec.class.name,
      })),
      assignments: teacher.assignments.map((a: any) => ({
        id: a.id,
        subjectName: a.subject.name,
        subjectCode: a.subject.code,
        className: a.class.name,
        sectionName: a.section.name,
        academicYear: a.academicYear,
      })),
    };
  }

  async update(id: number, updateTeacherDto: UpdateTeacherDto) {
    const teacher = await this.prisma.teacherProfile.findFirst({
      where: { id, deletedAt: null },
    });
    if (!teacher) {
      throw new NotFoundException(`Teacher profile with ID ${id} not found.`);
    }

    if (updateTeacherDto.employeeId) {
      const existingEmp = await this.prisma.teacherProfile.findUnique({
        where: { employeeId: updateTeacherDto.employeeId },
      });
      if (existingEmp && existingEmp.id !== id) {
        throw new ConflictException(`Employee ID "${updateTeacherDto.employeeId}" is already in use.`);
      }
    }

    const { profilePicture, profileImage, gender, joiningDate, dateOfBirth, status, ...rest } = updateTeacherDto;
    const data: any = { ...rest };
    if (joiningDate) data.joiningDate = new Date(joiningDate);
    if (dateOfBirth) data.dateOfBirth = new Date(dateOfBirth);
    if (gender) data.gender = gender.charAt(0).toUpperCase() + gender.slice(1).toLowerCase();
    if (profileImage !== undefined || profilePicture !== undefined) {
      data.profileImage = profileImage || profilePicture || null;
    }

    await this.prisma.teacherProfile.update({
      where: { id },
      data,
    });

    return this.findOne(id, { role: { name: 'ADMIN' } });
  }

  async remove(id: number) {
    const teacher = await this.prisma.teacherProfile.findFirst({
      where: { id, deletedAt: null },
    });
    if (!teacher) {
      throw new NotFoundException(`Teacher profile with ID ${id} not found.`);
    }

    await this.prisma.teacherProfile.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
    return { id, deleted: true };
  }
}
