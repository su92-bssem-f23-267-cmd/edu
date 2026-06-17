import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SendMessageDto } from './dto/send-message.dto';
import { MessageQueryDto } from './dto/message-query.dto';

@Injectable()
export class MessagesService {
  constructor(private readonly prisma: PrismaService) {}

  async send(dto: SendMessageDto, senderUserId: number) {
    if (dto.receiverId === senderUserId) {
      throw new BadRequestException('You cannot send a message to yourself.');
    }

    const receiver = await this.prisma.user.findFirst({
      where: { id: dto.receiverId, isActive: true },
    });
    if (!receiver) {
      throw new NotFoundException(`Receiver user with ID ${dto.receiverId} not found or is inactive.`);
    }

    const sender = await this.prisma.user.findUnique({
      where: { id: senderUserId },
    });
    const senderName = sender ? `${sender.firstName} ${sender.lastName}` : 'System User';

    return this.prisma.$transaction(async (tx) => {
      // 1. Create Message
      const message = await tx.message.create({
        data: {
          senderId: senderUserId,
          receiverId: dto.receiverId,
          subject: dto.subject || null,
          content: dto.content,
        },
      });

      // 2. Create Notification for receiver
      await tx.notification.create({
        data: {
          userId: dto.receiverId,
          title: `New Message from ${senderName}`,
          message: dto.subject ? `Subject: ${dto.subject}` : 'You have received a new internal message.',
        },
      });

      return message;
    });
  }

  async findInbox(userId: number, query: MessageQueryDto) {
    const { page = 1, limit = 10, search } = query;
    const skip = (page - 1) * limit;

    const where: any = {
      receiverId: userId,
      deletedAt: null,
    };

    if (search) {
      where.OR = [
        { subject: { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } },
        { sender: { firstName: { contains: search, mode: 'insensitive' } } },
        { sender: { lastName: { contains: search, mode: 'insensitive' } } },
      ];
    }

    const [items, total] = await Promise.all([
      this.prisma.message.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          sender: true,
        },
      }),
      this.prisma.message.count({ where }),
    ]);

    const formatted = items.map((item) => ({
      id: item.id,
      uuid: item.uuid,
      senderId: item.senderId,
      senderName: `${item.sender.firstName} ${item.sender.lastName}`,
      subject: item.subject,
      content: item.content,
      isRead: item.isRead,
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

  async findSent(userId: number, query: MessageQueryDto) {
    const { page = 1, limit = 10, search } = query;
    const skip = (page - 1) * limit;

    const where: any = {
      senderId: userId,
      deletedAt: null,
    };

    if (search) {
      where.OR = [
        { subject: { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } },
        { receiver: { firstName: { contains: search, mode: 'insensitive' } } },
        { receiver: { lastName: { contains: search, mode: 'insensitive' } } },
      ];
    }

    const [items, total] = await Promise.all([
      this.prisma.message.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          receiver: true,
        },
      }),
      this.prisma.message.count({ where }),
    ]);

    const formatted = items.map((item) => ({
      id: item.id,
      uuid: item.uuid,
      receiverId: item.receiverId,
      receiverName: `${item.receiver.firstName} ${item.receiver.lastName}`,
      subject: item.subject,
      content: item.content,
      isRead: item.isRead,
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

  async findOne(id: number, userId: number) {
    const message = await this.prisma.message.findUnique({
      where: { id },
      include: {
        sender: true,
        receiver: true,
      },
    });

    if (!message || message.deletedAt) {
      throw new NotFoundException(`Message with ID ${id} not found.`);
    }

    if (message.senderId !== userId && message.receiverId !== userId) {
      throw new ForbiddenException('Access denied: You are not authorized to view this message.');
    }

    // Mark as read if user is the receiver and message is unread
    if (message.receiverId === userId && !message.isRead) {
      return this.prisma.message.update({
        where: { id },
        data: {
          isRead: true,
          readAt: new Date(),
        },
        include: {
          sender: true,
          receiver: true,
        },
      });
    }

    return message;
  }

  async remove(id: number, userId: number) {
    const message = await this.prisma.message.findFirst({
      where: { id, deletedAt: null },
    });

    if (!message) {
      throw new NotFoundException(`Message with ID ${id} not found.`);
    }

    if (message.senderId !== userId && message.receiverId !== userId) {
      throw new ForbiddenException('Access denied: You are not authorized to delete this message.');
    }

    return this.prisma.message.update({
      where: { id },
      data: {
        deletedAt: new Date(),
      },
    });
  }
}
