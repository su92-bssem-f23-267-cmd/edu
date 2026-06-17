import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SmsTeachersService } from './sms-teachers.service';
import { CreateSmsTeacherDto } from './dto/create-sms-teacher.dto';
import { UpdateSmsTeacherDto } from './dto/update-sms-teacher.dto';

@ApiTags('SMS - Teachers')
@Controller('sms/teachers')
export class SmsTeachersController {
  constructor(private readonly smsTeachersService: SmsTeachersService) {}

  @Post()
  @ApiOperation({ summary: 'Create SMS Teacher' })
  @ApiResponse({ status: 201, description: 'Teacher created successfully.' })
  @ApiResponse({ status: 400, description: 'Invalid input.' })
  @ApiResponse({ status: 409, description: 'Email already exists.' })
  create(@Body() createSmsTeacherDto: CreateSmsTeacherDto) {
    return this.smsTeachersService.create(createSmsTeacherDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all SMS Teachers' })
  @ApiResponse({ status: 200, description: 'List of teachers retrieved.' })
  findAll() {
    return this.smsTeachersService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get SMS Teacher by ID' })
  @ApiResponse({ status: 200, description: 'Teacher details retrieved.' })
  @ApiResponse({ status: 404, description: 'Teacher not found.' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.smsTeachersService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update SMS Teacher' })
  @ApiResponse({ status: 200, description: 'Teacher updated successfully.' })
  @ApiResponse({ status: 404, description: 'Teacher not found.' })
  @ApiResponse({ status: 409, description: 'Email already exists.' })
  update(@Param('id', ParseIntPipe) id: number, @Body() updateSmsTeacherDto: UpdateSmsTeacherDto) {
    return this.smsTeachersService.update(id, updateSmsTeacherDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete SMS Teacher' })
  @ApiResponse({ status: 200, description: 'Teacher deleted successfully.' })
  @ApiResponse({ status: 404, description: 'Teacher not found.' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.smsTeachersService.remove(id);
  }
}
