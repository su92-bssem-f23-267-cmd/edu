import { Test, TestingModule } from '@nestjs/testing';
import { StudentAttendanceService } from './student-attendance.service';
import { PrismaService } from '../prisma/prisma.service';
import { EventEmitterService } from '../common/events/event-emitter.service';

describe('StudentAttendanceService', () => {
  let service: StudentAttendanceService;

  const mockPrismaService = {
    studentAttendance: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      upsert: jest.fn(),
      count: jest.fn(),
    },
    studentProfile: {
      findFirst: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
    },
    class: {
      findFirst: jest.fn(),
    },
    section: {
      findFirst: jest.fn(),
      findMany: jest.fn(),
    },
    teacherAssignment: {
      findFirst: jest.fn(),
    },
    teacherProfile: {
      findUnique: jest.fn(),
    },
    parentProfile: {
      findUnique: jest.fn(),
    },
    parentStudent: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
    },
    $transaction: jest.fn((cb) => cb(mockPrismaService)),
  };

  const mockEventEmitterService = {
    emit: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        StudentAttendanceService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
        {
          provide: EventEmitterService,
          useValue: mockEventEmitterService,
        },
      ],
    }).compile();

    service = module.get<StudentAttendanceService>(StudentAttendanceService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
