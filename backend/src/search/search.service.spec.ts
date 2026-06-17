import { Test, TestingModule } from '@nestjs/testing';
import { SearchService } from './search.service';
import { PrismaService } from '../prisma/prisma.service';

describe('SearchService', () => {
  let service: SearchService;

  const mockPrismaService = {
    studentProfile: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
    },
    teacherProfile: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
    },
    parentProfile: {
      findUnique: jest.fn(),
    },
    parentStudent: {
      findMany: jest.fn(),
    },
    teacherAssignment: {
      findMany: jest.fn(),
    },
    class: {
      findMany: jest.fn(),
    },
    subject: {
      findMany: jest.fn(),
    },
    invoice: {
      findMany: jest.fn(),
    },
    timetable: {
      findMany: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SearchService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<SearchService>(SearchService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
