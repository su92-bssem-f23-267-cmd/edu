import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SmsParentsService } from './sms-parents.service';
import { CreateSmsParentDto } from './dto/create-sms-parent.dto';
import { UpdateSmsParentDto } from './dto/update-sms-parent.dto';

@ApiTags('SMS - Parents')
@Controller('sms/parents')
export class SmsParentsController {
  constructor(private readonly smsParentsService: SmsParentsService) {}

  @Post()
  @ApiOperation({ summary: 'Create SMS Parent' })
  @ApiResponse({ status: 201, description: 'Parent created successfully.' })
  @ApiResponse({ status: 400, description: 'Invalid input.' })
  @ApiResponse({ status: 409, description: 'Email or phone already exists.' })
  create(@Body() createSmsParentDto: CreateSmsParentDto) {
    return this.smsParentsService.create(createSmsParentDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all SMS Parents' })
  @ApiResponse({ status: 200, description: 'List of parents retrieved.' })
  findAll() {
    return this.smsParentsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get SMS Parent by ID' })
  @ApiResponse({ status: 200, description: 'Parent details retrieved.' })
  @ApiResponse({ status: 404, description: 'Parent not found.' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.smsParentsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update SMS Parent' })
  @ApiResponse({ status: 200, description: 'Parent updated successfully.' })
  @ApiResponse({ status: 404, description: 'Parent not found.' })
  @ApiResponse({ status: 409, description: 'Email or phone already exists.' })
  update(@Param('id', ParseIntPipe) id: number, @Body() updateSmsParentDto: UpdateSmsParentDto) {
    return this.smsParentsService.update(id, updateSmsParentDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete SMS Parent' })
  @ApiResponse({ status: 200, description: 'Parent deleted successfully.' })
  @ApiResponse({ status: 404, description: 'Parent not found.' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.smsParentsService.remove(id);
  }
}
