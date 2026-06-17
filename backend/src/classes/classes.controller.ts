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
import { ClassesService } from './classes.service';
import { CreateClassDto } from './dto/create-class.dto';
import { UpdateClassDto } from './dto/update-class.dto';
import { BaseQueryDto } from '../common/dto/query.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Classes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('classes')
export class ClassesController {
  constructor(private readonly classesService: ClassesService) {}

  @Roles('ADMIN')
  @Post()
  @ApiOperation({ summary: 'Create a new class (Admin Only)' })
  @ApiResponse({ status: 201, description: 'Class successfully created.' })
  @ApiResponse({ status: 400, description: 'Invalid input.' })
  @ApiResponse({ status: 409, description: 'Class name already exists.' })
  create(@Body() createClassDto: CreateClassDto) {
    return this.classesService.create(createClassDto);
  }

  @Roles('ADMIN', 'TEACHER')
  @Get()
  @ApiOperation({ summary: 'Get all classes (Admin and Teacher)' })
  @ApiResponse({ status: 200, description: 'Return list of classes.' })
  findAll(@Query() query: BaseQueryDto, @CurrentUser() user: any) {
    return this.classesService.findAll(query, user);
  }

  @Roles('ADMIN', 'TEACHER')
  @Get(':id')
  @ApiOperation({ summary: 'Get class by ID (Admin and Teacher)' })
  @ApiResponse({ status: 200, description: 'Return class details.' })
  @ApiResponse({ status: 404, description: 'Class not found.' })
  findOne(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: any) {
    return this.classesService.findOne(id, user);
  }

  @Roles('ADMIN')
  @Patch(':id')
  @ApiOperation({ summary: 'Update class (Admin Only)' })
  @ApiResponse({ status: 200, description: 'Class successfully updated.' })
  @ApiResponse({ status: 404, description: 'Class not found.' })
  @ApiResponse({ status: 409, description: 'Class name already exists.' })
  update(@Param('id', ParseIntPipe) id: number, @Body() updateClassDto: UpdateClassDto) {
    return this.classesService.update(id, updateClassDto);
  }

  @Roles('ADMIN')
  @Delete(':id')
  @ApiOperation({ summary: 'Soft delete class (Admin Only)' })
  @ApiResponse({ status: 200, description: 'Class successfully deleted.' })
  @ApiResponse({ status: 404, description: 'Class not found.' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.classesService.remove(id);
  }
}
