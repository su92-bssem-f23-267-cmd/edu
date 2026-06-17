import { Test, TestingModule } from '@nestjs/testing';
import { AttendanceReportsService } from './attendance-reports.service';
import { PrismaService } from '../prisma/prisma.service';

describe('AttendanceReportsService', () => {
  let service: AttendanceReportsService;

  const mockPrismaService = {
    studentProfile: {
      count: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
    },
    studentAttendance: {
      findMany: jest.fn(),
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
        AttendanceReportsService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<AttendanceReportsService>(AttendanceReportsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
