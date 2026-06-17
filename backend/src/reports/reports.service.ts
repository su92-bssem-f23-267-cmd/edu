import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CacheService } from '../common/cache/cache.service';

@Injectable()
export class ReportsService {
  private readonly STATS_CACHE_KEY = 'dashboard_stats';

  constructor(
    private readonly prisma: PrismaService,
    private readonly cacheService: CacheService,
  ) {}

  async getDashboardStats() {
    // Attempt cache retrieval
    const cached = await this.cacheService.get<any>(this.STATS_CACHE_KEY);
    if (cached) {
      return { ...cached, _fromCache: true };
    }

    const [studentCount, teacherCount, classCount] = await Promise.all([
      this.prisma.studentProfile.count({ where: { deletedAt: null } }),
      this.prisma.teacherProfile.count({ where: { deletedAt: null } }),
      this.prisma.class.count({ where: { deletedAt: null, isActive: true } }),
    ]);

    // Financial calculations
    const financialAgg = await this.prisma.invoice.aggregate({
      where: { deletedAt: null },
      _sum: {
        amount: true,
        paidAmount: true,
      },
    });

    const totalBilled = Number(financialAgg._sum.amount || 0);
    const totalCollected = Number(financialAgg._sum.paidAmount || 0);
    const totalOutstanding = Math.max(0, totalBilled - totalCollected);

    const stats = {
      counts: {
        students: studentCount,
        teachers: teacherCount,
        classes: classCount,
      },
      financials: {
        totalBilled,
        totalCollected,
        totalOutstanding,
      },
    };

    // Cache the aggregated values for 5 minutes (300 seconds)
    await this.cacheService.set(this.STATS_CACHE_KEY, stats, 300);

    return { ...stats, _fromCache: false };
  }

  async getFinanceSummary() {
    const invoices = await this.prisma.invoice.findMany({
      where: { deletedAt: null },
      select: {
        status: true,
        amount: true,
        paidAmount: true,
      },
    });

    const summary = {
      PAID: { count: 0, total: 0 },
      UNPAID: { count: 0, total: 0 },
      PARTIALLY_PAID: { count: 0, total: 0 },
      OVERDUE: { count: 0, total: 0 },
      VOID: { count: 0, total: 0 },
    };

    for (const inv of invoices) {
      const status = inv.status;
      if (summary[status]) {
        summary[status].count += 1;
        summary[status].total += Number(inv.amount);
      }
    }

    return summary;
  }

  async exportLedgerCsv(): Promise<string> {
    const invoices = await this.prisma.invoice.findMany({
      where: { deletedAt: null },
      include: {
        student: {
          include: { user: true, class: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const csvLines = [
      'Invoice Number,Student Name,Class,Title,Amount Billed,Amount Paid,Due Date,Status,Created At',
    ];

    for (const inv of invoices) {
      const studentName = `"${inv.student.user.firstName} ${inv.student.user.lastName}"`;
      const className = `"${inv.student.class.name}"`;
      const title = `"${inv.title.replace(/"/g, '""')}"`;
      const row = [
        inv.invoiceNumber,
        studentName,
        className,
        title,
        Number(inv.amount).toFixed(2),
        Number(inv.paidAmount).toFixed(2),
        inv.dueDate.toISOString().split('T')[0],
        inv.status,
        inv.createdAt.toISOString().split('T')[0],
      ];
      csvLines.push(row.join(','));
    }

    return csvLines.join('\n');
  }
}
