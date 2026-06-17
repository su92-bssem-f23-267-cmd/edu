import { Test, TestingModule } from '@nestjs/testing';
import { TeacherAttendanceService } from './teacher-attendance.service';
import { PrismaService } from '../prisma/prisma.service';

describe('TeacherAttendanceService', () => {
  let service: TeacherAttendanceService;

  const mockPrismaService = {
    teacherAttendance: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
    },
    teacherProfile: {
      findUnique: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TeacherAttendanceService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<TeacherAttendanceService>(TeacherAttendanceService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
