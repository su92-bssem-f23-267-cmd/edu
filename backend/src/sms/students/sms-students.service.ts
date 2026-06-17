import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateSmsStudentDto } from './dto/create-sms-student.dto';
import { UpdateSmsStudentDto } from './dto/update-sms-student.dto';

@Injectable()
export class SmsStudentsService {
  constructor(private prisma: PrismaService) {}

  async create(createSmsStudentDto: CreateSmsStudentDto) {
    const { classId, parentId, dateOfBirth, ...rest } = createSmsStudentDto;

    // Validate Class existence
    const cls = await this.prisma.smsClass.findUnique({
      where: { id: classId },
    });
    if (!cls) {
      throw new BadRequestException(`Class with ID ${classId} not found.`);
    }

    // Validate Parent existence
    const parent = await this.prisma.smsParent.findUnique({
      where: { id: parentId },
    });
    if (!parent) {
      throw new BadRequestException(`Parent with ID ${parentId} not found.`);
    }

    // Generate unique admission number
    let admissionNumber = '';
    let isUnique = false;
    while (!isUnique) {
      const randomPart = Math.floor(1000 + Math.random() * 9000).toString();
      admissionNumber = `ADM-${new Date().getFullYear()}-${randomPart}`;
      const existing = await this.prisma.smsStudent.findUnique({
        where: { admissionNumber },
      });
      if (!existing) {
        isUnique = true;
      }
    }

    return this.prisma.smsStudent.create({
      data: {
        admissionNumber,
        classId,
        parentId,
        dateOfBirth: new Date(dateOfBirth),
        ...rest,
      },
      include: {
        class: true,
        parent: true,
      },
    });
  }

  async findAll() {
    return this.prisma.smsStudent.findMany({
      include: {
        class: true,
        parent: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: number) {
    const student = await this.prisma.smsStudent.findUnique({
      where: { id },
      include: {
        class: true,
        parent: true,
      },
    });
    if (!student) {
      throw new NotFoundException(`Student with ID ${id} not found.`);
    }
    return student;
  }

  async update(id: number, updateSmsStudentDto: UpdateSmsStudentDto) {
    const student = await this.prisma.smsStudent.findUnique({
      where: { id },
    });
    if (!student) {
      throw new NotFoundException(`Student with ID ${id} not found.`);
    }

    const { classId, parentId, dateOfBirth, ...rest } = updateSmsStudentDto;

    if (classId) {
      const cls = await this.prisma.smsClass.findUnique({
        where: { id: classId },
      });
      if (!cls) {
        throw new BadRequestException(`Class with ID ${classId} not found.`);
      }
    }

    if (parentId) {
      const parent = await this.prisma.smsParent.findUnique({
        where: { id: parentId },
      });
      if (!parent) {
        throw new BadRequestException(`Parent with ID ${parentId} not found.`);
      }
    }

    return this.prisma.smsStudent.update({
      where: { id },
      data: {
        ...(classId && { classId }),
        ...(parentId && { parentId }),
        ...(dateOfBirth && { dateOfBirth: new Date(dateOfBirth) }),
        ...rest,
      },
      include: {
        class: true,
        parent: true,
      },
    });
  }

  async remove(id: number) {
    const student = await this.prisma.smsStudent.findUnique({
      where: { id },
    });
    if (!student) {
      throw new NotFoundException(`Student with ID ${id} not found.`);
    }

    await this.prisma.smsStudent.delete({
      where: { id },
    });
    return { id, deleted: true };
  }
}
