import { Test, TestingModule } from '@nestjs/testing';
import { ResultsService } from './results.service';
import { PrismaService } from '../prisma/prisma.service';

describe('ResultsService', () => {
  let service: ResultsService;

  const mockPrismaService = {
    result: {
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      findMany: jest.fn(),
      upsert: jest.fn(),
      updateMany: jest.fn(),
    },
    exam: { findFirst: jest.fn() },
    studentProfile: { findMany: jest.fn(), findUnique: jest.fn() },
    examSchedule: { findMany: jest.fn() },
    mark: { findMany: jest.fn() },
    parentProfile: { findUnique: jest.fn() },
    parentStudent: { findUnique: jest.fn() },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ResultsService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<ResultsService>(ResultsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
