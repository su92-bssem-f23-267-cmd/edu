import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateSmsClassDto } from './dto/create-sms-class.dto';
import { UpdateSmsClassDto } from './dto/update-sms-class.dto';

@Injectable()
export class SmsClassesService {
  constructor(private prisma: PrismaService) {}

  async create(createSmsClassDto: CreateSmsClassDto) {
    const { classTeacherId, ...rest } = createSmsClassDto;

    if (classTeacherId) {
      const teacher = await this.prisma.smsTeacher.findUnique({
        where: { id: classTeacherId },
      });
      if (!teacher) {
        throw new BadRequestException(`Teacher with ID ${classTeacherId} not found.`);
      }
    }

    return this.prisma.smsClass.create({
      data: {
        classTeacherId: classTeacherId || null,
        ...rest,
      },
      include: {
        classTeacher: true,
      },
    });
  }

  async findAll() {
    return this.prisma.smsClass.findMany({
      include: {
        classTeacher: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: number) {
    const cls = await this.prisma.smsClass.findUnique({
      where: { id },
      include: {
        classTeacher: true,
        students: true,
      },
    });
    if (!cls) {
      throw new NotFoundException(`Class with ID ${id} not found.`);
    }
    return cls;
  }

  async update(id: number, updateSmsClassDto: UpdateSmsClassDto) {
    const cls = await this.prisma.smsClass.findUnique({
      where: { id },
    });
    if (!cls) {
      throw new NotFoundException(`Class with ID ${id} not found.`);
    }

    const { classTeacherId, ...rest } = updateSmsClassDto;

    if (classTeacherId) {
      const teacher = await this.prisma.smsTeacher.findUnique({
        where: { id: classTeacherId },
      });
      if (!teacher) {
        throw new BadRequestException(`Teacher with ID ${classTeacherId} not found.`);
      }
    }

    return this.prisma.smsClass.update({
      where: { id },
      data: {
        ...(classTeacherId !== undefined && { classTeacherId: classTeacherId || null }),
        ...rest,
      },
      include: {
        classTeacher: true,
      },
    });
  }

  async remove(id: number) {
    const cls = await this.prisma.smsClass.findUnique({
      where: { id },
    });
    if (!cls) {
      throw new NotFoundException(`Class with ID ${id} not found.`);
    }

    await this.prisma.smsClass.delete({
      where: { id },
    });
    return { id, deleted: true };
  }
}
