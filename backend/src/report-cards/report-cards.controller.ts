import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ReportCardsService } from './report-cards.service';
import { GenerateReportCardsDto } from './dto/generate-report-cards.dto';
import { UpdateReportCardRemarksDto } from './dto/update-report-card-remarks.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Report Cards')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('report-cards')
export class ReportCardsController {
  constructor(private readonly reportCardsService: ReportCardsService) {}

  @Roles('ADMIN')
  @Post('generate')
  @ApiOperation({ summary: 'Generate report cards for an exam class-wise (Admin Only)' })
  @ApiResponse({ status: 201, description: 'Report cards generated.' })
  generate(@Body() dto: GenerateReportCardsDto) {
    return this.reportCardsService.generate(dto);
  }

  @Roles('ADMIN', 'TEACHER')
  @Patch(':id/remarks')
  @ApiOperation({ summary: 'Add/Update teacher or principal remarks on a report card' })
  updateRemarks(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateReportCardRemarksDto,
    @CurrentUser() user: any,
  ) {
    return this.reportCardsService.updateRemarks(id, dto, user.id);
  }

  @Roles('ADMIN')
  @Patch(':id/publish')
  @ApiOperation({ summary: 'Toggle publication state of a report card (Admin Only)' })
  togglePublish(
    @Param('id', ParseIntPipe) id: number,
    @Body('isPublished') isPublished: boolean,
  ) {
    return this.reportCardsService.togglePublish(id, isPublished);
  }

  @Roles('ADMIN', 'TEACHER', 'PARENT')
  @Get('student/:studentId')
  @ApiOperation({ summary: 'Get report cards of a specific student (RBAC check for parent)' })
  findOneStudentReportCards(
    @Param('studentId', ParseIntPipe) studentId: number,
    @CurrentUser() user: any,
  ) {
    return this.reportCardsService.findOneStudentReportCards(studentId, user);
  }

  @Roles('STUDENT')
  @Get('me')
  @ApiOperation({ summary: 'Get own published report cards (Student Only)' })
  findMyReportCards(@CurrentUser() user: any) {
    return this.reportCardsService.findMyReportCards(user.id);
  }
}
