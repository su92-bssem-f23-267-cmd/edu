import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SmsDashboardService } from './sms-dashboard.service';

@ApiTags('SMS - Dashboard')
@Controller('sms/dashboard')
export class SmsDashboardController {
  constructor(private readonly smsDashboardService: SmsDashboardService) {}

  @Get('stats')
  @ApiOperation({ summary: 'Get SMS dashboard statistics' })
  @ApiResponse({ status: 200, description: 'Dashboard counts retrieved.' })
  getStats() {
    return this.smsDashboardService.getStats();
  }
}
