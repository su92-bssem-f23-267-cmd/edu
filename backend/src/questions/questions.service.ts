import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateQuestionDto } from './dto/create-question.dto';
import { UpdateQuestionDto } from './dto/update-question.dto';
import { QuestionQueryDto } from './dto/question-query.dto';

@Injectable()
export class QuestionsService {
  constructor(private readonly prisma: PrismaService) {}

  async validateQuestion(dto: any) {
    const { subjectId, classId, questionType, options } = dto;

    // Subject validation
    const sub = await this.prisma.subject.findFirst({
      where: { id: subjectId, deletedAt: null },
    });
    if (!sub) {
      throw new BadRequestException(`Subject with ID ${subjectId} does not exist.`);
    }

    // Class validation
    if (classId) {
      const cls = await this.prisma.class.findFirst({
        where: { id: classId, deletedAt: null },
      });
      if (!cls) {
        throw new BadRequestException(`Class with ID ${classId} does not exist.`);
      }
    }

    // MCQ Options validation
    if (questionType === 'MCQ' && (!options || options.length === 0)) {
      throw new BadRequestException('Options are required for multiple choice questions (MCQ).');
    }
  }

  async create(dto: CreateQuestionDto, userId: number) {
    await this.validateQuestion(dto);

    return this.prisma.question.create({
      data: {
        subjectId: dto.subjectId,
        classId: dto.classId || null,
        questionText: dto.questionText,
        questionType: dto.questionType,
        difficulty: dto.difficulty,
        options: dto.options || [],
        correctAnswer: dto.correctAnswer,
        marks: dto.marks ?? 1,
        isActive: dto.isActive ?? true,
        createdBy: userId,
      },
    });
  }

  async findAll(query: QuestionQueryDto) {
    const {
      page = 1,
      limit = 10,
      search,
      sortBy,
      sortOrder,
      subjectId,
      classId,
      questionType,
      difficulty,
      isActive,
    } = query;
    const skip = (page - 1) * limit;

    const where: any = { deletedAt: null };

    if (subjectId) where.subjectId = subjectId;
    if (classId) where.classId = classId;
    if (questionType) where.questionType = questionType;
    if (difficulty) where.difficulty = difficulty;
    if (isActive !== undefined) {
      where.isActive = isActive === 'true' || isActive === '1';
    }

    if (search) {
      where.questionText = { contains: search, mode: 'insensitive' };
    }

    const orderBy: any = {};
    if (sortBy) {
      orderBy[sortBy] = sortOrder || 'asc';
    } else {
      orderBy.createdAt = 'desc';
    }

    const [items, total] = await Promise.all([
      this.prisma.question.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: {
          subject: true,
          class: true,
        },
      }),
      this.prisma.question.count({ where }),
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
    const question = await this.prisma.question.findUnique({
      where: { id },
      include: {
        subject: true,
        class: true,
      },
    });

    if (!question || question.deletedAt) {
      throw new NotFoundException(`Question with ID ${id} not found.`);
    }

    return question;
  }

  async update(id: number, dto: UpdateQuestionDto) {
    const existing = await this.prisma.question.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException(`Question with ID ${id} not found.`);
    }

    const merged = { ...existing, ...dto };
    await this.validateQuestion(merged);

    return this.prisma.question.update({
      where: { id },
      data: {
        subjectId: dto.subjectId,
        classId: dto.classId !== undefined ? dto.classId : undefined,
        questionText: dto.questionText,
        questionType: dto.questionType,
        difficulty: dto.difficulty,
        options: dto.options,
        correctAnswer: dto.correctAnswer,
        marks: dto.marks,
        isActive: dto.isActive,
      },
    });
  }

  async remove(id: number) {
    const existing = await this.prisma.question.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException(`Question with ID ${id} not found.`);
    }

    return this.prisma.question.update({
      where: { id },
      data: {
        deletedAt: new Date(),
      },
    });
  }
}
