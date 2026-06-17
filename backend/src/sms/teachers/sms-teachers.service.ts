import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateSmsTeacherDto } from './dto/create-sms-teacher.dto';
import { UpdateSmsTeacherDto } from './dto/update-sms-teacher.dto';

@Injectable()
export class SmsTeachersService {
  constructor(private prisma: PrismaService) {}

  async create(createSmsTeacherDto: CreateSmsTeacherDto) {
    const { email, joiningDate, ...rest } = createSmsTeacherDto;

    const existing = await this.prisma.smsTeacher.findUnique({
      where: { email },
    });
    if (existing) {
      throw new ConflictException(`Teacher with email "${email}" already exists.`);
    }

    return this.prisma.smsTeacher.create({
      data: {
        email,
        joiningDate: new Date(joiningDate),
        ...rest,
      },
    });
  }

  async findAll() {
    return this.prisma.smsTeacher.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: number) {
    const teacher = await this.prisma.smsTeacher.findUnique({
      where: { id },
    });
    if (!teacher) {
      throw new NotFoundException(`Teacher with ID ${id} not found.`);
    }
    return teacher;
  }

  async update(id: number, updateSmsTeacherDto: UpdateSmsTeacherDto) {
    const teacher = await this.prisma.smsTeacher.findUnique({
      where: { id },
    });
    if (!teacher) {
      throw new NotFoundException(`Teacher with ID ${id} not found.`);
    }

    const { email, joiningDate, ...rest } = updateSmsTeacherDto;

    if (email) {
      const existing = await this.prisma.smsTeacher.findUnique({
        where: { email },
      });
      if (existing && existing.id !== id) {
        throw new ConflictException(`Teacher with email "${email}" already exists.`);
      }
    }

    return this.prisma.smsTeacher.update({
      where: { id },
      data: {
        ...(email && { email }),
        ...(joiningDate && { joiningDate: new Date(joiningDate) }),
        ...rest,
      },
    });
  }

  async remove(id: number) {
    const teacher = await this.prisma.smsTeacher.findUnique({
      where: { id },
    });
    if (!teacher) {
      throw new NotFoundException(`Teacher with ID ${id} not found.`);
    }

    await this.prisma.smsTeacher.delete({
      where: { id },
    });
    return { id, deleted: true };
  }
}
