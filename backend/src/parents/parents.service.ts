import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateParentDto } from './dto/create-parent.dto';
import { UpdateParentDto } from './dto/update-parent.dto';
import { LinkStudentDto } from './dto/link-student.dto';
import { BaseQueryDto } from '../common/dto/query.dto';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class ParentsService {
  constructor(private prisma: PrismaService) {}

  async create(createParentDto: any) {
    let { userId, name, email, phoneNumber, occupation, address, childrenIds, ...rest } = createParentDto;

    // 1. Resolve or create user if userId is missing
    if (!userId) {
      // Find role
      const parentRole = await this.prisma.role.findUnique({
        where: { name: 'PARENT' },
      });
      if (!parentRole) {
        throw new NotFoundException('PARENT role not found.');
      }

      if (!email) {
        email = `parent_${Date.now()}@school.com`;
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
            firstName: firstName || 'Parent',
            lastName: lastName || 'User',
            phoneNumber: phoneNumber || null,
            roleId: parentRole.id,
            isActive: true,
            isEmailVerified: true,
          },
        });
        userId = newUser.id;
      }
    } else {
      // Check user exists and has PARENT role
      const user = await this.prisma.user.findFirst({
        where: { id: userId },
        include: { role: true },
      });
      if (!user) {
        throw new NotFoundException(`User with ID ${userId} not found.`);
      }
      if (user.role.name !== 'PARENT') {
        throw new BadRequestException(`User with ID ${userId} does not have the PARENT role.`);
      }
    }

    // 2. Check 1-to-1 profile constraint
    const existingProfile = await this.prisma.parentProfile.findFirst({
      where: { userId, deletedAt: null },
    });
    if (existingProfile) {
      throw new ConflictException(`Parent profile already exists for user ID ${userId}.`);
    }

    const parentProfile = await this.prisma.parentProfile.create({
      data: {
        userId,
        occupation,
        address,
        ...rest,
      },
      include: {
        user: true,
      },
    });

    // Link children
    if (childrenIds && Array.isArray(childrenIds)) {
      for (const childIdVal of childrenIds) {
        const studentId = typeof childIdVal === 'string' ? parseInt(childIdVal, 10) : childIdVal;
        if (isNaN(studentId)) continue;
        
        await this.prisma.parentStudent.create({
          data: {
            parentId: parentProfile.id,
            studentId,
            relationship: 'Guardian',
            isPrimaryGuardian: true,
          }
        }).catch(() => {});
      }
    }

    return this.findOne(parentProfile.id);
  }

  async findAll(query: BaseQueryDto) {
    const { page = 1, limit = 10, search, sortBy, sortOrder } = query;
    const skip = (page - 1) * limit;

    const where: any = {
      deletedAt: null,
    };

    if (search) {
      where.OR = [
        { emergencyContactName: { contains: search, mode: 'insensitive' } },
        { occupation: { contains: search, mode: 'insensitive' } },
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
      this.prisma.parentProfile.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        include: {
          user: true,
          students: true,
          _count: {
            select: {
              students: true,
            },
          },
        },
      }),
      this.prisma.parentProfile.count({ where }),
    ]);

    const data = items.map((p: any) => ({
      id: p.id,
      uuid: p.uuid,
      occupation: p.occupation,
      address: p.address,
      relationshipNotes: p.relationshipNotes,
      emergencyContactName: p.emergencyContactName,
      emergencyContactPhone: p.emergencyContactPhone,
      firstName: p.user.firstName,
      lastName: p.user.lastName,
      name: `${p.user.firstName} ${p.user.lastName}`,
      email: p.user.email,
      phoneNumber: p.user.phoneNumber || '',
      isActive: p.user.isActive,
      status: p.user.isActive ? 'Active' : 'Inactive',
      studentCount: p._count.students,
      childrenIds: p.students.map((junction: any) => String(junction.studentId)),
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

  async findOne(id: number) {
    const parent = await this.prisma.parentProfile.findFirst({
      where: { id, deletedAt: null },
      include: {
        user: true,
        students: {
          include: {
            student: {
              include: { user: true, class: true, section: true },
            },
          },
        },
      },
    });

    if (!parent) {
      throw new NotFoundException(`Parent profile with ID ${id} not found.`);
    }

    return {
      id: parent.id,
      uuid: parent.uuid,
      occupation: parent.occupation,
      address: parent.address,
      relationshipNotes: parent.relationshipNotes,
      emergencyContactName: parent.emergencyContactName,
      emergencyContactPhone: parent.emergencyContactPhone,
      firstName: parent.user.firstName,
      lastName: parent.user.lastName,
      email: parent.user.email,
      isActive: parent.user.isActive,
      status: parent.user.isActive ? 'Active' : 'Inactive',
      students: parent.students.map((junction: any) => ({
        id: junction.student.id,
        relationship: junction.relationship,
        isPrimaryGuardian: junction.isPrimaryGuardian,
        firstName: junction.student.user.firstName,
        lastName: junction.student.user.lastName,
        rollNumber: junction.student.rollNumber,
        admissionNumber: junction.student.admissionNumber,
        className: junction.student.class.name,
        sectionName: junction.student.section.name,
      })),
    };
  }

  async update(id: number, updateParentDto: UpdateParentDto) {
    const parentProfile = await this.prisma.parentProfile.findUnique({
      where: { id },
      include: { user: true }
    });
    if (!parentProfile) {
      throw new NotFoundException(`Parent profile with ID ${id} not found.`);
    }

    const { name, email, phoneNumber, childrenIds, ...rest } = updateParentDto;

    // Update parent profile fields
    await this.prisma.parentProfile.update({
      where: { id },
      data: rest,
    });

    // Update user fields if present
    if (name || email || phoneNumber !== undefined) {
      const userData: any = {};
      if (name) {
        const [firstName = '', ...lastNameArr] = name.split(' ');
        userData.firstName = firstName;
        userData.lastName = lastNameArr.join(' ');
      }
      if (email) userData.email = email;
      if (phoneNumber !== undefined) userData.phoneNumber = phoneNumber;

      await this.prisma.user.update({
        where: { id: parentProfile.userId },
        data: userData,
      });
    }

    // Update children links if childrenIds is passed
    if (childrenIds && Array.isArray(childrenIds)) {
      // Delete existing links
      await this.prisma.parentStudent.deleteMany({
        where: { parentId: id },
      });

      // Insert new links
      for (const childIdVal of childrenIds) {
        const studentId = typeof childIdVal === 'string' ? parseInt(childIdVal, 10) : childIdVal;
        if (isNaN(studentId)) continue;

        await this.prisma.parentStudent.create({
          data: {
            parentId: id,
            studentId,
            relationship: 'Guardian',
            isPrimaryGuardian: true,
          }
        }).catch(() => {});
      }
    }

    return this.findOne(id);
  }

  async remove(id: number) {
    // Fetch profile with user relation to get user ID
    const profile = await this.prisma.parentProfile.findUnique({
      where: { id },
      include: { user: true },
    });
    if (!profile) {
      throw new NotFoundException(`Parent profile with ID ${id} not found.`);
    }
    // Soft delete parent profile
    await this.prisma.parentProfile.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
    // Soft delete associated user if exists
    if (profile.user && profile.user.id) {
      await this.prisma.user.update({
        where: { id: profile.user.id },
        data: { isActive: false },
      });
    }
    // Remove child links
    await this.prisma.parentStudent.deleteMany({ where: { parentId: id } });
    return { id, deleted: true };
  }

  async linkStudent(parentId: number, linkStudentDto: LinkStudentDto) {
    const { studentId, relationship, isPrimaryGuardian = false } = linkStudentDto;

    await this.findOne(parentId);

    const student = await this.prisma.studentProfile.findFirst({
      where: { id: studentId, deletedAt: null },
    });
    if (!student) {
      throw new NotFoundException(`Student profile with ID ${studentId} not found.`);
    }

    const existing = await this.prisma.parentStudent.findUnique({
      where: {
        parentId_studentId: {
          parentId,
          studentId,
        },
      },
    });
    if (existing) {
      throw new ConflictException('This student is already linked to this parent profile.');
    }

    return this.prisma.parentStudent.create({
      data: {
        parentId,
        studentId,
        relationship,
        isPrimaryGuardian,
      },
      include: {
        student: { include: { user: true } },
      },
    });
  }

  async unlinkStudent(parentId: number, studentId: number) {
    await this.findOne(parentId);

    const junction = await this.prisma.parentStudent.findUnique({
      where: {
        parentId_studentId: {
          parentId,
          studentId,
        },
      },
    });
    if (!junction) {
      throw new NotFoundException(`Student with ID ${studentId} is not linked to Parent ID ${parentId}.`);
    }

    await this.prisma.parentStudent.delete({
      where: {
        parentId_studentId: {
          parentId,
          studentId,
        },
      },
    });

    return { parentId, studentId, unlinked: true };
  }

  async getLinkedStudents(parentId: number) {
    const parent = await this.findOne(parentId);
    return parent.students;
  }
}
