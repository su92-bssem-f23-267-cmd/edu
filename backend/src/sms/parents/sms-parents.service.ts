import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateSmsParentDto } from './dto/create-sms-parent.dto';
import { UpdateSmsParentDto } from './dto/update-sms-parent.dto';

@Injectable()
export class SmsParentsService {
  constructor(private prisma: PrismaService) {}

  async create(createSmsParentDto: CreateSmsParentDto) {
    const { email, phone, ...rest } = createSmsParentDto;

    // Check unique email
    const existingEmail = await this.prisma.smsParent.findUnique({
      where: { email },
    });
    if (existingEmail) {
      throw new ConflictException(`Parent with email "${email}" already exists.`);
    }

    // Check unique phone (since prisma schema has no unique on phone, we check in service)
    const existingPhone = await this.prisma.smsParent.findFirst({
      where: { phone },
    });
    if (existingPhone) {
      throw new ConflictException(`Parent with phone "${phone}" already exists.`);
    }

    return this.prisma.smsParent.create({
      data: {
        email,
        phone,
        ...rest,
      },
    });
  }

  async findAll() {
    return this.prisma.smsParent.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: number) {
    const parent = await this.prisma.smsParent.findUnique({
      where: { id },
      include: {
        students: true,
      },
    });
    if (!parent) {
      throw new NotFoundException(`Parent with ID ${id} not found.`);
    }
    return parent;
  }

  async update(id: number, updateSmsParentDto: UpdateSmsParentDto) {
    const parent = await this.prisma.smsParent.findUnique({
      where: { id },
    });
    if (!parent) {
      throw new NotFoundException(`Parent with ID ${id} not found.`);
    }

    const { email, phone, ...rest } = updateSmsParentDto;

    if (email) {
      const existingEmail = await this.prisma.smsParent.findUnique({
        where: { email },
      });
      if (existingEmail && existingEmail.id !== id) {
        throw new ConflictException(`Parent with email "${email}" already exists.`);
      }
    }

    if (phone) {
      const existingPhone = await this.prisma.smsParent.findFirst({
        where: { phone },
      });
      if (existingPhone && existingPhone.id !== id) {
        throw new ConflictException(`Parent with phone "${phone}" already exists.`);
      }
    }

    return this.prisma.smsParent.update({
      where: { id },
      data: {
        ...(email && { email }),
        ...(phone && { phone }),
        ...rest,
      },
    });
  }

  async remove(id: number) {
    const parent = await this.prisma.smsParent.findUnique({
      where: { id },
    });
    if (!parent) {
      throw new NotFoundException(`Parent with ID ${id} not found.`);
    }

    await this.prisma.smsParent.delete({
      where: { id },
    });
    return { id, deleted: true };
  }
}
