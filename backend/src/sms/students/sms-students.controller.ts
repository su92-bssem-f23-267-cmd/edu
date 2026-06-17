import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SmsStudentsService } from './sms-students.service';
import { CreateSmsStudentDto } from './dto/create-sms-student.dto';
import { UpdateSmsStudentDto } from './dto/update-sms-student.dto';

@ApiTags('SMS - Students')
@Controller('sms/students')
export class SmsStudentsController {
  constructor(private readonly smsStudentsService: SmsStudentsService) {}

  @Post()
  @ApiOperation({ summary: 'Create SMS Student' })
  @ApiResponse({ status: 201, description: 'Student created successfully.' })
  @ApiResponse({ status: 400, description: 'Invalid input / Class or Parent not found.' })
  create(@Body() createSmsStudentDto: CreateSmsStudentDto) {
    return this.smsStudentsService.create(createSmsStudentDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all SMS Students' })
  @ApiResponse({ status: 200, description: 'List of students retrieved.' })
  findAll() {
    return this.smsStudentsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get SMS Student by ID' })
  @ApiResponse({ status: 200, description: 'Student details retrieved.' })
  @ApiResponse({ status: 404, description: 'Student not found.' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.smsStudentsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update SMS Student' })
  @ApiResponse({ status: 200, description: 'Student updated successfully.' })
  @ApiResponse({ status: 404, description: 'Student not found.' })
  @ApiResponse({ status: 400, description: 'Class or Parent not found.' })
  update(@Param('id', ParseIntPipe) id: number, @Body() updateSmsStudentDto: UpdateSmsStudentDto) {
    return this.smsStudentsService.update(id, updateSmsStudentDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete SMS Student' })
  @ApiResponse({ status: 200, description: 'Student deleted successfully.' })
  @ApiResponse({ status: 404, description: 'Student not found.' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.smsStudentsService.remove(id);
  }
}
