import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateHolidayDto } from './dto/create-holiday.dto';
import { UpdateHolidayDto } from './dto/update-holiday.dto';
import { HolidayQueryDto } from './dto/holiday-query.dto';

@Injectable()
export class HolidaysService {
  constructor(private readonly prisma: PrismaService) {}

  private normalizeDate(dateStr: string): Date {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) {
      throw new BadRequestException(`Invalid date format: ${dateStr}`);
    }
    date.setUTCHours(0, 0, 0, 0);
    return date;
  }

  async create(dto: CreateHolidayDto, userId: number) {
    const holidayDate = this.normalizeDate(dto.holidayDate);
    return this.prisma.holiday.create({
      data: {
        title: dto.title,
        description: dto.description,
        holidayDate,
        isRecurring: dto.isRecurring || false,
        createdBy: userId,
      },
    });
  }

  async findAll(query: HolidayQueryDto) {
    const { page = 1, limit = 10, search, sortBy, sortOrder, dateFrom, dateTo, isRecurring } = query;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (dateFrom || dateTo) {
      where.holidayDate = {};
      if (dateFrom) where.holidayDate.gte = this.normalizeDate(dateFrom);
      if (dateTo) where.holidayDate.lte = this.normalizeDate(dateTo);
    }

    if (isRecurring !== undefined) {
      where.isRecurring = isRecurring === 'true' || isRecurring === '1';
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const orderBy: any = {};
    if (sortBy) {
      orderBy[sortBy] = sortOrder || 'asc';
    } else {
      orderBy.holidayDate = 'asc';
    }

    const [items, total] = await Promise.all([
      this.prisma.holiday.findMany({
        where,
        skip,
        take: limit,
        orderBy,
      }),
      this.prisma.holiday.count({ where }),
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
    const item = await this.prisma.holiday.findUnique({
      where: { id },
    });
    if (!item) {
      throw new NotFoundException(`Holiday with ID ${id} not found.`);
    }
    return item;
  }

  async update(id: number, dto: UpdateHolidayDto) {
    const item = await this.prisma.holiday.findUnique({
      where: { id },
    });
    if (!item) {
      throw new NotFoundException(`Holiday with ID ${id} not found.`);
    }

    const data: any = { ...dto };
    if (dto.holidayDate) data.holidayDate = this.normalizeDate(dto.holidayDate);

    return this.prisma.holiday.update({
      where: { id },
      data,
    });
  }

  async remove(id: number) {
    const item = await this.prisma.holiday.findUnique({
      where: { id },
    });
    if (!item) {
      throw new NotFoundException(`Holiday with ID ${id} not found.`);
    }

    await this.prisma.holiday.delete({
      where: { id },
    });

    return { id, deleted: true };
  }
}
