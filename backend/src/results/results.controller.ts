import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  Query,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { ResultsService } from './results.service';
import { GenerateResultsDto } from './dto/generate-results.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Results Consolidation')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('results')
export class ResultsController {
  constructor(private readonly resultsService: ResultsService) {}

  @Roles('ADMIN')
  @Post('generate')
  @ApiOperation({ summary: 'Calculate/Consolidate exam results for students (Admin Only)' })
  @ApiResponse({ status: 201, description: 'Results successfully calculated.' })
  generate(@Body() dto: GenerateResultsDto) {
    return this.resultsService.generate(dto);
  }

  @Roles('ADMIN')
  @Post('publish/:examId')
  @ApiOperation({ summary: 'Publish exam results to make them visible to students/parents (Admin Only)' })
  publish(@Param('examId', ParseIntPipe) examId: number) {
    return this.resultsService.publish(examId);
  }

  @Roles('ADMIN', 'TEACHER', 'PARENT')
  @Get('student/:studentId')
  @ApiOperation({ summary: 'Get exam results of a specific student (RBAC check for parent relationship)' })
  findOneStudentResults(
    @Param('studentId', ParseIntPipe) studentId: number,
    @CurrentUser() user: any,
  ) {
    return this.resultsService.findOneStudentResults(studentId, user);
  }

  @Roles('STUDENT')
  @Get('me')
  @ApiOperation({ summary: 'Get own published results (Student Only)' })
  findMyResults(@CurrentUser() user: any) {
    return this.resultsService.findMyResults(user.id);
  }

  @Roles('ADMIN', 'TEACHER')
  @Get('merit-list')
  @ApiOperation({ summary: 'Generate class-wise or section-wise merit rank listing (Admin/Teacher Only)' })
  @ApiQuery({ name: 'examId', type: Number })
  @ApiQuery({ name: 'classId', type: Number })
  @ApiQuery({ name: 'sectionId', type: Number, required: false })
  generateMeritList(
    @Query('examId', ParseIntPipe) examId: number,
    @Query('classId', ParseIntPipe) classId: number,
    @Query('sectionId', new ParseIntPipe({ optional: true })) sectionId?: number,
  ) {
    return this.resultsService.generateMeritList(examId, classId, sectionId);
  }
}
