import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SubjectsService } from './subjects.service';
import { CreateSubjectDto } from './dto/create-subject.dto';
import { UpdateSubjectDto } from './dto/update-subject.dto';
import { BaseQueryDto } from '../common/dto/query.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Subjects')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('subjects')
export class SubjectsController {
  constructor(private readonly subjectsService: SubjectsService) {}

  @Roles('ADMIN')
  @Post()
  @ApiOperation({ summary: 'Create a new subject (Admin Only)' })
  @ApiResponse({ status: 201, description: 'Subject successfully created.' })
  @ApiResponse({ status: 400, description: 'Invalid input.' })
  @ApiResponse({ status: 409, description: 'Subject name or code already exists.' })
  create(@Body() createSubjectDto: CreateSubjectDto) {
    return this.subjectsService.create(createSubjectDto);
  }

  @Roles('ADMIN', 'TEACHER')
  @Get()
  @ApiOperation({ summary: 'Get all subjects (Admin and Teacher)' })
  @ApiResponse({ status: 200, description: 'Return list of subjects.' })
  findAll(@Query() query: BaseQueryDto, @CurrentUser() user: any) {
    return this.subjectsService.findAll(query, user);
  }

  @Roles('ADMIN', 'TEACHER')
  @Get(':id')
  @ApiOperation({ summary: 'Get subject by ID (Admin and Teacher)' })
  @ApiResponse({ status: 200, description: 'Return subject details.' })
  @ApiResponse({ status: 404, description: 'Subject not found.' })
  findOne(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: any) {
    return this.subjectsService.findOne(id, user);
  }

  @Roles('ADMIN')
  @Patch(':id')
  @ApiOperation({ summary: 'Update subject (Admin Only)' })
  @ApiResponse({ status: 200, description: 'Subject successfully updated.' })
  @ApiResponse({ status: 404, description: 'Subject not found.' })
  @ApiResponse({ status: 409, description: 'Subject name or code already exists.' })
  update(@Param('id', ParseIntPipe) id: number, @Body() updateSubjectDto: UpdateSubjectDto) {
    return this.subjectsService.update(id, updateSubjectDto);
  }

  @Roles('ADMIN')
  @Delete(':id')
  @ApiOperation({ summary: 'Soft delete subject (Admin Only)' })
  @ApiResponse({ status: 200, description: 'Subject successfully deleted.' })
  @ApiResponse({ status: 404, description: 'Subject not found.' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.subjectsService.remove(id);
  }
}
