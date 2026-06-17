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
import { SectionsService } from './sections.service';
import { CreateSectionDto } from './dto/create-section.dto';
import { UpdateSectionDto } from './dto/update-section.dto';
import { BaseQueryDto } from '../common/dto/query.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Sections')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('sections')
export class SectionsController {
  constructor(private readonly sectionsService: SectionsService) {}

  @Roles('ADMIN')
  @Post()
  @ApiOperation({ summary: 'Create a new section (Admin Only)' })
  @ApiResponse({ status: 201, description: 'Section successfully created.' })
  @ApiResponse({ status: 400, description: 'Invalid input.' })
  @ApiResponse({ status: 409, description: 'Section already exists in this class.' })
  create(@Body() createSectionDto: CreateSectionDto) {
    return this.sectionsService.create(createSectionDto);
  }

  @Roles('ADMIN', 'TEACHER')
  @Get()
  @ApiOperation({ summary: 'Get all sections (Admin and Teacher)' })
  @ApiResponse({ status: 200, description: 'Return list of sections.' })
  findAll(@Query() query: BaseQueryDto, @CurrentUser() user: any) {
    return this.sectionsService.findAll(query, user);
  }

  @Roles('ADMIN', 'TEACHER')
  @Get(':id')
  @ApiOperation({ summary: 'Get section by ID (Admin and Teacher)' })
  @ApiResponse({ status: 200, description: 'Return section details and student list.' })
  @ApiResponse({ status: 404, description: 'Section not found.' })
  findOne(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: any) {
    return this.sectionsService.findOne(id, user);
  }

  @Roles('ADMIN')
  @Patch(':id')
  @ApiOperation({ summary: 'Update section (Admin Only)' })
  @ApiResponse({ status: 200, description: 'Section successfully updated.' })
  @ApiResponse({ status: 404, description: 'Section not found.' })
  @ApiResponse({ status: 409, description: 'Section already exists in this class.' })
  update(@Param('id', ParseIntPipe) id: number, @Body() updateSectionDto: UpdateSectionDto) {
    return this.sectionsService.update(id, updateSectionDto);
  }

  @Roles('ADMIN')
  @Delete(':id')
  @ApiOperation({ summary: 'Soft delete section (Admin Only)' })
  @ApiResponse({ status: 200, description: 'Section successfully deleted.' })
  @ApiResponse({ status: 404, description: 'Section not found.' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.sectionsService.remove(id);
  }
}
