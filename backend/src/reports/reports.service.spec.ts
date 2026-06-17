import { Test, TestingModule } from '@nestjs/testing';
import { ReportsService } from './reports.service';
import { PrismaService } from '../prisma/prisma.service';
import { CacheService } from '../common/cache/cache.service';

describe('ReportsService', () => {
  let service: ReportsService;

  const mockPrismaService = {
    studentProfile: {
      count: jest.fn(),
    },
    teacherProfile: {
      count: jest.fn(),
    },
    class: {
      count: jest.fn(),
    },
    invoice: {
      aggregate: jest.fn().mockResolvedValue({ _sum: { amount: 0, paidAmount: 0 } }),
      findMany: jest.fn().mockResolvedValue([]),
    },
  };

  const mockCacheService = {
    get: jest.fn(),
    set: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReportsService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
        {
          provide: CacheService,
          useValue: mockCacheService,
        },
      ],
    }).compile();

    service = module.get<ReportsService>(ReportsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
