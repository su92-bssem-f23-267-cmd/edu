import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditLogQueryDto } from './dto/audit-log-query.dto';

@Injectable()
export class AuditLogsService {
  constructor(private readonly prisma: PrismaService) {}

  async log(data: {
    action: string;
    entityName: string;
    entityId?: string;
    oldValue?: any;
    newValue?: any;
    userId?: number;
    ipAddress?: string;
    userAgent?: string;
  }) {
    try {
      return await this.prisma.auditLog.create({
        data: {
          action: data.action,
          entityName: data.entityName,
          entityId: data.entityId || null,
          oldValue: data.oldValue ? JSON.parse(JSON.stringify(data.oldValue)) : undefined,
          newValue: data.newValue ? JSON.parse(JSON.stringify(data.newValue)) : undefined,
          userId: data.userId || null,
          ipAddress: data.ipAddress || null,
          userAgent: data.userAgent || null,
        },
      });
    } catch (error) {
      // Gracefully prevent database errors from breaking core request flows
      console.error('Failed to write audit log:', error);
    }
  }

  async findAll(query: AuditLogQueryDto) {
    const { page = 1, limit = 10, userId, action, entityName } = query;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (userId) where.userId = userId;
    if (action) where.action = { contains: action, mode: 'insensitive' };
    if (entityName) where.entityName = { contains: entityName, mode: 'insensitive' };

    const [items, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              role: { select: { name: true } },
            },
          },
        },
      }),
      this.prisma.auditLog.count({ where }),
    ]);

    return {
      items,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}
