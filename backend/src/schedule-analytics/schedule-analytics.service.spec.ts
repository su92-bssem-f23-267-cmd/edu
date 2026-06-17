import { Test, TestingModule } from '@nestjs/testing';
import { ScheduleAnalyticsService } from './schedule-analytics.service';
import { PrismaService } from '../prisma/prisma.service';

describe('ScheduleAnalyticsService', () => {
  let service: ScheduleAnalyticsService;

  const mockPrismaService = {
    teacherProfile: {
      findMany: jest.fn(),
    },
    section: {
      findMany: jest.fn(),
    },
    subject: {
      findMany: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ScheduleAnalyticsService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<ScheduleAnalyticsService>(ScheduleAnalyticsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
