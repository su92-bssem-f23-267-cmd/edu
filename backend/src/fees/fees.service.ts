import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateFeeStructureDto } from './dto/create-fee-structure.dto';
import { UpdateFeeStructureDto } from './dto/update-fee-structure.dto';
import { FeeStructureQueryDto } from './dto/fee-structure-query.dto';

@Injectable()
export class FeesService {
  constructor(private readonly prisma: PrismaService) {}

  async validateClass(classId?: number) {
    if (classId) {
      const cls = await this.prisma.class.findFirst({
        where: { id: classId, deletedAt: null },
      });
      if (!cls) {
        throw new BadRequestException(`Class with ID ${classId} does not exist.`);
      }
    }
  }

  async create(dto: CreateFeeStructureDto, userId: number) {
    await this.validateClass(dto.classId);

    return this.prisma.feeStructure.create({
      data: {
        name: dto.name,
        amount: dto.amount,
        classId: dto.classId || null,
        academicYear: dto.academicYear,
        frequency: dto.frequency,
        createdBy: userId,
      },
    });
  }

  async findAll(query: FeeStructureQueryDto) {
    const {
      page = 1,
      limit = 10,
      search,
      sortBy,
      sortOrder,
      classId,
      academicYear,
      frequency,
    } = query;
    const skip = (page - 1) * limit;

    const where: any = { deletedAt: null };

    if (classId) where.classId = classId;
    if (academicYear) where.academicYear = academicYear;
    if (frequency) where.frequency = frequency;

    if (search) {
      where.name = { contains: search, mode: 'insensitive' };
    }

    const orderBy: any = {};
    if (sortBy) {
      orderBy[sortBy] = sortOrder || 'asc';
    } else {
      orderBy.createdAt = 'desc';
    }

    const [items, total] = await Promise.all([
      this.prisma.feeStructure.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: {
          class: true,
        },
      }),
      this.prisma.feeStructure.count({ where }),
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

  async findOne(id: number) {
    const structure = await this.prisma.feeStructure.findUnique({
      where: { id },
      include: { class: true },
    });

    if (!structure || structure.deletedAt) {
      throw new NotFoundException(`Fee structure with ID ${id} not found.`);
    }

    return structure;
  }

  async update(id: number, dto: UpdateFeeStructureDto) {
    const existing = await this.prisma.feeStructure.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException(`Fee structure with ID ${id} not found.`);
    }

    if (dto.classId !== undefined) {
      await this.validateClass(dto.classId);
    }

    return this.prisma.feeStructure.update({
      where: { id },
      data: {
        name: dto.name,
        amount: dto.amount,
        classId: dto.classId !== undefined ? dto.classId : undefined,
        academicYear: dto.academicYear,
        frequency: dto.frequency,
      },
    });
  }

  async remove(id: number) {
    const existing = await this.prisma.feeStructure.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException(`Fee structure with ID ${id} not found.`);
    }

    return this.prisma.feeStructure.update({
      where: { id },
      data: {
        deletedAt: new Date(),
      },
    });
  }
}
