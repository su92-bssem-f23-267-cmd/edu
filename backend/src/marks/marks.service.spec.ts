import { Test, TestingModule } from '@nestjs/testing';
import { MarksService } from './marks.service';
import { PrismaService } from '../prisma/prisma.service';

describe('MarksService', () => {
  let service: MarksService;

  const mockPrismaService = {
    mark: {
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      findMany: jest.fn(),
      upsert: jest.fn(),
      count: jest.fn(),
    },
    user: { findUnique: jest.fn() },
    teacherProfile: { findUnique: jest.fn() },
    examSchedule: { findUnique: jest.fn() },
    studentProfile: { findUnique: jest.fn() },
    parentProfile: { findUnique: jest.fn() },
    parentStudent: { findMany: jest.fn() },
    $transaction: jest.fn((cb) => cb(mockPrismaService)),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MarksService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<MarksService>(MarksService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
