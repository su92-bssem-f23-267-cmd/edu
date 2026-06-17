import { Test, TestingModule } from '@nestjs/testing';
import { ExamSchedulesService } from './exam-schedules.service';
import { PrismaService } from '../prisma/prisma.service';

describe('ExamSchedulesService', () => {
  let service: ExamSchedulesService;

  const mockPrismaService = {
    examSchedule: {
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      count: jest.fn(),
    },
    exam: { findFirst: jest.fn() },
    class: { findFirst: jest.fn() },
    section: { findFirst: jest.fn() },
    subject: { findFirst: jest.fn() },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ExamSchedulesService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<ExamSchedulesService>(ExamSchedulesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
