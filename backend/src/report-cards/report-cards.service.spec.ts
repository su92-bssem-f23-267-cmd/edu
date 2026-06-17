import { Test, TestingModule } from '@nestjs/testing';
import { ReportCardsService } from './report-cards.service';
import { PrismaService } from '../prisma/prisma.service';

describe('ReportCardsService', () => {
  let service: ReportCardsService;

  const mockPrismaService = {
    reportCard: {
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      findMany: jest.fn(),
      upsert: jest.fn(),
      update: jest.fn(),
    },
    exam: { findFirst: jest.fn() },
    studentProfile: { findMany: jest.fn(), findUnique: jest.fn() },
    result: { findMany: jest.fn() },
    studentAttendance: { count: jest.fn() },
    parentProfile: { findUnique: jest.fn() },
    parentStudent: { findUnique: jest.fn() },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReportCardsService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<ReportCardsService>(ReportCardsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
