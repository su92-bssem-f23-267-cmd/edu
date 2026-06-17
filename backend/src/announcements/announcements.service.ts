import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAnnouncementDto } from './dto/create-announcement.dto';
import { AnnouncementQueryDto } from './dto/announcement-query.dto';
import { TargetAudience } from '@prisma/client';

@Injectable()
export class AnnouncementsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateAnnouncementDto, createdByUserId: number) {
    if (dto.targetAudience === 'SPECIFIC_CLASS' && !dto.classId) {
      throw new BadRequestException('Class ID is required when target audience is SPECIFIC_CLASS.');
    }

    if (dto.classId) {
      const cls = await this.prisma.class.findFirst({
        where: { id: dto.classId, deletedAt: null },
      });
      if (!cls) {
        throw new NotFoundException(`Class with ID ${dto.classId} not found.`);
      }
    }

    return this.prisma.$transaction(async (tx) => {
      // 1. Create Announcement
      const announcement = await tx.announcement.create({
        data: {
          title: dto.title,
          content: dto.content,
          targetAudience: dto.targetAudience,
          classId: dto.classId || null,
          createdBy: createdByUserId,
        },
      });

      // 2. Identify target user IDs for notifications
      let targetUserIds: number[] = [];

      if (dto.targetAudience === 'ALL') {
        const users = await tx.user.findMany({ where: { isActive: true } });
        targetUserIds = users.map((u) => u.id);
      } else if (dto.targetAudience === 'SPECIFIC_CLASS') {
        const students = await tx.studentProfile.findMany({
          where: { classId: dto.classId, deletedAt: null, isActive: true },
          select: { userId: true },
        });
        targetUserIds = students.map((s) => s.userId);

        // Also notify parents of children in this class
        const connections = await tx.parentStudent.findMany({
          where: {
            student: { classId: dto.classId, deletedAt: null, isActive: true },
          },
          include: { parent: true },
        });
        const parentUserIds = connections.map((c) => c.parent.userId);
        targetUserIds = [...new Set([...targetUserIds, ...parentUserIds])];
      } else {
        // ADMIN, TEACHER, STUDENT, PARENT
        const role = await tx.role.findUnique({
          where: { name: dto.targetAudience },
        });
        if (role) {
          const users = await tx.user.findMany({
            where: { roleId: role.id, isActive: true },
            select: { id: true },
          });
          targetUserIds = users.map((u) => u.id);
        }
      }

      // 3. Create persistent Notification logs
      if (targetUserIds.length > 0) {
        await tx.notification.createMany({
          data: targetUserIds.map((userId) => ({
            userId,
            title: `New Announcement: ${dto.title}`,
            message: dto.content.length > 100 ? `${dto.content.substring(0, 97)}...` : dto.content,
          })),
        });
      }

      return announcement;
    });
  }

  async findAll(query: AnnouncementQueryDto, currentUser: any) {
    const {
      page = 1,
      limit = 10,
      search,
      sortBy,
      sortOrder,
      targetAudience,
      classId,
    } = query;
    const skip = (page - 1) * limit;

    const where: any = { deletedAt: null };

    if (targetAudience) where.targetAudience = targetAudience;
    if (classId) where.classId = classId;

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } },
      ];
    }

    // RBAC check: restrict visible announcements
    const roleName = currentUser.role?.name;
    if (roleName !== 'ADMIN') {
      const allowedAudiences: TargetAudience[] = ['ALL'];

      if (roleName === 'TEACHER') {
        allowedAudiences.push('TEACHER');
      } else if (roleName === 'STUDENT') {
        allowedAudiences.push('STUDENT');
        const student = await this.prisma.studentProfile.findUnique({
          where: { userId: currentUser.id },
        });
        if (student) {
          // Can see announcements for ALL, STUDENT, or SPECIFIC_CLASS (matching classId)
          where.OR = [
            { targetAudience: { in: ['ALL', 'STUDENT'] } },
            { targetAudience: 'SPECIFIC_CLASS', classId: student.classId },
          ];
        }
      } else if (roleName === 'PARENT') {
        allowedAudiences.push('PARENT');
        const parent = await this.prisma.parentProfile.findUnique({
          where: { userId: currentUser.id },
        });
        if (parent) {
          const connections = await this.prisma.parentStudent.findMany({
            where: { parentId: parent.id },
            include: { student: true },
          });
          const classIds = connections.map((c) => c.student.classId);

          // Can see announcements for ALL, PARENT, or SPECIFIC_CLASS (matching children classIds)
          where.OR = [
            { targetAudience: { in: ['ALL', 'PARENT'] } },
            { targetAudience: 'SPECIFIC_CLASS', classId: { in: classIds } },
          ];
        }
      }

      if (!where.OR) {
        where.targetAudience = { in: allowedAudiences };
      }
    }

    const orderBy: any = {};
    if (sortBy) {
      orderBy[sortBy] = sortOrder || 'asc';
    } else {
      orderBy.createdAt = 'desc';
    }

    const [items, total] = await Promise.all([
      this.prisma.announcement.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: {
          class: true,
          createdByUser: true,
        },
      }),
      this.prisma.announcement.count({ where }),
    ]);

    const formatted = items.map((item) => ({
      id: item.id,
      uuid: item.uuid,
      title: item.title,
      content: item.content,
      targetAudience: item.targetAudience,
      className: item.class?.name || null,
      createdByName: `${item.createdByUser.firstName} ${item.createdByUser.lastName}`,
      createdAt: item.createdAt,
    }));

    return {
      items: formatted,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: number, currentUser: any) {
    const announcement = await this.prisma.announcement.findUnique({
      where: { id },
      include: {
        class: true,
        createdByUser: true,
      },
    });

    if (!announcement || announcement.deletedAt) {
      throw new NotFoundException(`Announcement with ID ${id} not found.`);
    }

    // RBAC check
    const roleName = currentUser.role?.name;
    if (roleName !== 'ADMIN' && announcement.targetAudience !== 'ALL') {
      if (roleName === 'TEACHER' && announcement.targetAudience !== 'TEACHER') {
        throw new ForbiddenException('Access denied: You are not in the target audience.');
      } else if (roleName === 'STUDENT') {
        const student = await this.prisma.studentProfile.findUnique({
          where: { userId: currentUser.id },
        });
        const isTargetClass = announcement.targetAudience === 'SPECIFIC_CLASS' && announcement.classId === student?.classId;
        if (announcement.targetAudience !== 'STUDENT' && !isTargetClass) {
          throw new ForbiddenException('Access denied: You are not in the target audience.');
        }
      } else if (roleName === 'PARENT') {
        const parent = await this.prisma.parentProfile.findUnique({
          where: { userId: currentUser.id },
        });
        const connections = await this.prisma.parentStudent.findMany({
          where: { parentId: parent?.id || 0 },
          include: { student: true },
        });
        const classIds = connections.map((c) => c.student.classId);
        const isTargetClass = announcement.targetAudience === 'SPECIFIC_CLASS' && classIds.includes(announcement.classId || 0);

        if (announcement.targetAudience !== 'PARENT' && !isTargetClass) {
          throw new ForbiddenException('Access denied: You are not in the target audience.');
        }
      }
    }

    return announcement;
  }

  async remove(id: number) {
    const existing = await this.prisma.announcement.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException(`Announcement with ID ${id} not found.`);
    }

    return this.prisma.announcement.update({
      where: { id },
      data: {
        deletedAt: new Date(),
      },
    });
  }
}
