import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from './../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';
import { GlobalExceptionFilter } from '../src/common/filters/global-exception.filter';
import { CustomLogger } from '../src/logger/logger.service';

describe('Authentication (e2e)', () => {
  let app: INestApplication;

  const mockPrismaService = {
    onModuleInit: jest.fn().mockImplementation(() => Promise.resolve()),
    onModuleDestroy: jest.fn().mockImplementation(() => Promise.resolve()),
    $connect: jest.fn().mockImplementation(() => Promise.resolve()),
    $disconnect: jest.fn().mockImplementation(() => Promise.resolve()),
    user: {
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    setting: {
      upsert: jest.fn().mockResolvedValue({}),
      findMany: jest.fn().mockResolvedValue([]),
      findUnique: jest.fn(),
      update: jest.fn(),
    },
  };

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(mockPrismaService)
      .compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api/v1');
    
    // Register global exception filter for E2E tests
    const logger = new CustomLogger();
    app.useGlobalFilters(new GlobalExceptionFilter(logger));
    
    await app.init();
  });

  it('/auth/login (POST) - should return 401 with invalid credentials', () => {
    mockPrismaService.user.findUnique.mockResolvedValue(null);

    return request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'wrong@school.com', password: 'WrongPassword123!' })
      .expect(401)
      .expect((res) => {
        expect(res.body.success).toBe(false);
        expect(res.body.message).toBeDefined();
        expect(Array.isArray(res.body.errors)).toBe(true);
      });
  });

  afterAll(async () => {
    await app.close();
  });
});
