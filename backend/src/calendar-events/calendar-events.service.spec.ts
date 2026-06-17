import { Test, TestingModule } from '@nestjs/testing';
import { CalendarEventsService } from './calendar-events.service';
import { PrismaService } from '../prisma/prisma.service';

describe('CalendarEventsService', () => {
  let service: CalendarEventsService;

  const mockPrismaService = {
    calendarEvent: {
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      count: jest.fn(),
    },
    studentProfile: {
      findUnique: jest.fn(),
    },
    teacherProfile: {
      findUnique: jest.fn(),
      count: jest.fn(),
    },
    parentProfile: {
      findUnique: jest.fn(),
    },
    parentStudent: {
      findMany: jest.fn(),
    },
    holiday: {
      findMany: jest.fn(),
    },
    timetable: {
      findMany: jest.fn(),
      count: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CalendarEventsService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<CalendarEventsService>(CalendarEventsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
