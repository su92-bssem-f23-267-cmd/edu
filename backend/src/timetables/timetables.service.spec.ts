import { Test, TestingModule } from '@nestjs/testing';
import { TimetablesService } from './timetables.service';
import { PrismaService } from '../prisma/prisma.service';

describe('TimetablesService', () => {
  let service: TimetablesService;

  const mockPrismaService = {
    timetable: {
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
    },
    teacherProfile: {
      findFirst: jest.fn(),
      findUnique: jest.fn(),
    },
    subject: {
      findFirst: jest.fn(),
    },
    section: {
      findFirst: jest.fn(),
    },
    studentProfile: {
      findUnique: jest.fn(),
    },
    parentProfile: {
      findUnique: jest.fn(),
    },
    parentStudent: {
      findMany: jest.fn(),
    },
    $transaction: jest.fn((cb) => cb(mockPrismaService)),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TimetablesService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<TimetablesService>(TimetablesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
