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
import { HolidaysService } from './holidays.service';
import { CreateHolidayDto } from './dto/create-holiday.dto';
import { UpdateHolidayDto } from './dto/update-holiday.dto';
import { HolidayQueryDto } from './dto/holiday-query.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Holidays')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('holidays')
export class HolidaysController {
  constructor(private readonly holidaysService: HolidaysService) {}

  @Roles('ADMIN')
  @Post()
  @ApiOperation({ summary: 'Create a school holiday (Admin Only)' })
  @ApiResponse({ status: 201, description: 'Holiday created.' })
  create(@Body() dto: CreateHolidayDto, @CurrentUser() user: any) {
    return this.holidaysService.create(dto, user.id);
  }

  @Roles('ADMIN', 'TEACHER', 'PARENT', 'STUDENT')
  @Get()
  @ApiOperation({ summary: 'List/Search school holidays' })
  @ApiResponse({ status: 200, description: 'Return list of holidays.' })
  findAll(@Query() query: HolidayQueryDto) {
    return this.holidaysService.findAll(query);
  }

  @Roles('ADMIN', 'TEACHER', 'PARENT', 'STUDENT')
  @Get(':id')
  @ApiOperation({ summary: 'Get holiday details by ID' })
  @ApiResponse({ status: 200, description: 'Return holiday detail.' })
  @ApiResponse({ status: 404, description: 'Holiday not found.' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.holidaysService.findOne(id);
  }

  @Roles('ADMIN')
  @Patch(':id')
  @ApiOperation({ summary: 'Update holiday details (Admin Only)' })
  @ApiResponse({ status: 200, description: 'Holiday updated.' })
  @ApiResponse({ status: 404, description: 'Holiday not found.' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateHolidayDto) {
    return this.holidaysService.update(id, dto);
  }

  @Roles('ADMIN')
  @Delete(':id')
  @ApiOperation({ summary: 'Delete a holiday (Admin Only)' })
  @ApiResponse({ status: 200, description: 'Holiday deleted.' })
  @ApiResponse({ status: 404, description: 'Holiday not found.' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.holidaysService.remove(id);
  }
}
