import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SmsClassesService } from './sms-classes.service';
import { CreateSmsClassDto } from './dto/create-sms-class.dto';
import { UpdateSmsClassDto } from './dto/update-sms-class.dto';

@ApiTags('SMS - Classes')
@Controller('sms/classes')
export class SmsClassesController {
  constructor(private readonly smsClassesService: SmsClassesService) {}

  @Post()
  @ApiOperation({ summary: 'Create SMS Class' })
  @ApiResponse({ status: 201, description: 'Class created successfully.' })
  @ApiResponse({ status: 400, description: 'Invalid input / Teacher not found.' })
  create(@Body() createSmsClassDto: CreateSmsClassDto) {
    return this.smsClassesService.create(createSmsClassDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all SMS Classes' })
  @ApiResponse({ status: 200, description: 'List of classes retrieved.' })
  findAll() {
    return this.smsClassesService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get SMS Class by ID' })
  @ApiResponse({ status: 200, description: 'Class details retrieved.' })
  @ApiResponse({ status: 404, description: 'Class not found.' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.smsClassesService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update SMS Class' })
  @ApiResponse({ status: 200, description: 'Class updated successfully.' })
  @ApiResponse({ status: 404, description: 'Class not found.' })
  @ApiResponse({ status: 400, description: 'Teacher not found.' })
  update(@Param('id', ParseIntPipe) id: number, @Body() updateSmsClassDto: UpdateSmsClassDto) {
    return this.smsClassesService.update(id, updateSmsClassDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete SMS Class' })
  @ApiResponse({ status: 200, description: 'Class deleted successfully.' })
  @ApiResponse({ status: 404, description: 'Class not found.' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.smsClassesService.remove(id);
  }
}
