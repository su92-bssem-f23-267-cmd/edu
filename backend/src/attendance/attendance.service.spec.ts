import { Test, TestingModule } from '@nestjs/testing';
import { AttendanceService } from './attendance.service';
import { PrismaService } from '../prisma/prisma.service';

describe('AttendanceService', () => {
  let service: AttendanceService;

  const mockPrismaService = {
    studentProfile: {
      count: jest.fn(),
    },
    studentAttendance: {
      findMany: jest.fn(),
    },
    teacherProfile: {
      count: jest.fn(),
    },
    teacherAttendance: {
      findMany: jest.fn(),
    },
    leaveRequest: {
      count: jest.fn(),
    },
    class: {
      count: jest.fn(),
    },
    section: {
      count: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AttendanceService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<AttendanceService>(AttendanceService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
