import { Test, TestingModule } from '@nestjs/testing';
import { AttendanceAnalyticsService } from './attendance-analytics.service';
import { PrismaService } from '../prisma/prisma.service';

describe('AttendanceAnalyticsService', () => {
  let service: AttendanceAnalyticsService;

  const mockPrismaService = {
    class: {
      findMany: jest.fn(),
    },
    studentAttendance: {
      findMany: jest.fn(),
    },
    studentProfile: {
      findUnique: jest.fn(),
    },
    teacherProfile: {
      findUnique: jest.fn(),
    },
    teacherAttendance: {
      findMany: jest.fn(),
    },
    parentProfile: {
      findUnique: jest.fn(),
    },
    parentStudent: {
      findUnique: jest.fn(),
    },
    teacherAssignment: {
      findFirst: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AttendanceAnalyticsService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<AttendanceAnalyticsService>(AttendanceAnalyticsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
