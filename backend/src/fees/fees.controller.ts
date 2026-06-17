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
import { FeesService } from './fees.service';
import { CreateFeeStructureDto } from './dto/create-fee-structure.dto';
import { UpdateFeeStructureDto } from './dto/update-fee-structure.dto';
import { FeeStructureQueryDto } from './dto/fee-structure-query.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Fee Structures')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('fee-structures')
export class FeesController {
  constructor(private readonly feesService: FeesService) {}

  @Roles('ADMIN')
  @Post()
  @ApiOperation({ summary: 'Create a fee structure definition (Admin Only)' })
  @ApiResponse({ status: 201, description: 'Fee structure created successfully.' })
  create(@Body() dto: CreateFeeStructureDto, @CurrentUser() user: any) {
    return this.feesService.create(dto, user.id);
  }

  @Roles('ADMIN', 'TEACHER', 'PARENT', 'STUDENT')
  @Get()
  @ApiOperation({ summary: 'List and filter fee structures' })
  findAll(@Query() query: FeeStructureQueryDto) {
    return this.feesService.findAll(query);
  }

  @Roles('ADMIN', 'TEACHER', 'PARENT', 'STUDENT')
  @Get(':id')
  @ApiOperation({ summary: 'Get details of a specific fee structure by ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.feesService.findOne(id);
  }

  @Roles('ADMIN')
  @Patch(':id')
  @ApiOperation({ summary: 'Update a fee structure definition (Admin Only)' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateFeeStructureDto,
  ) {
    return this.feesService.update(id, dto);
  }

  @Roles('ADMIN')
  @Delete(':id')
  @ApiOperation({ summary: 'Soft delete a fee structure definition (Admin Only)' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.feesService.remove(id);
  }
}
