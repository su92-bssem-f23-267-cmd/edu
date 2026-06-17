import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class SmsDashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getStats() {
    const [students, teachers, parents, classes] = await Promise.all([
      this.prisma.smsStudent.count(),
      this.prisma.smsTeacher.count(),
      this.prisma.smsParent.count(),
      this.prisma.smsClass.count(),
    ]);

    return { students, teachers, parents, classes };
  }
}
