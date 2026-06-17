import { Controller, Get, Res, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ReportsService } from './reports.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import type { Response } from 'express';

@ApiTags('Reports & Analytics')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('dashboard-stats')
  @ApiOperation({ summary: 'Retrieve high-level dashboard metrics (Admin Only, Cached)' })
  @ApiResponse({ status: 200, description: 'Dashboard stats returned successfully.' })
  getDashboardStats() {
    return this.reportsService.getDashboardStats();
  }

  @Get('finance-summary')
  @ApiOperation({ summary: 'Retrieve billing stats grouped by invoice status (Admin Only)' })
  @ApiResponse({ status: 200, description: 'Financial summary returned successfully.' })
  getFinanceSummary() {
    return this.reportsService.getFinanceSummary();
  }

  @Get('export/csv')
  @ApiOperation({ summary: 'Export financial ledger data as a downloadable CSV file (Admin Only)' })
  @ApiResponse({ status: 200, description: 'Ledger exported successfully.' })
  async exportLedgerCsv(@Res() res: Response) {
    const csv = await this.reportsService.exportLedgerCsv();
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="financial-ledger.csv"');
    return res.send(csv);
  }
}
