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
  ForbiddenException,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ParentsService } from './parents.service';
import { CreateParentDto } from './dto/create-parent.dto';
import { UpdateParentDto } from './dto/update-parent.dto';
import { LinkStudentDto } from './dto/link-student.dto';
import { BaseQueryDto } from '../common/dto/query.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Parents')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('parents')
export class ParentsController {
  constructor(private readonly parentsService: ParentsService) {}

  @Roles('ADMIN')
  @Post()
  @ApiOperation({ summary: 'Create a new parent profile (Admin Only)' })
  @ApiResponse({ status: 201, description: 'Parent profile successfully created.' })
  @ApiResponse({ status: 400, description: 'Invalid input / role mismatch.' })
  @ApiResponse({ status: 409, description: 'User ID profile already exists.' })
  create(@Body() createParentDto: CreateParentDto) {
    return this.parentsService.create(createParentDto);
  }

  @Roles('ADMIN')
  @Get()
  @ApiOperation({ summary: 'Get all parent profiles (Admin Only)' })
  @ApiResponse({ status: 200, description: 'Return list of parent profiles.' })
  findAll(@Query() query: BaseQueryDto) {
    return this.parentsService.findAll(query);
  }

  @Roles('ADMIN', 'PARENT')
  @Get(':id')
  @ApiOperation({ summary: 'Get parent profile by ID (RBAC Protected)' })
  @ApiResponse({ status: 200, description: 'Return parent profile details.' })
  @ApiResponse({ status: 404, description: 'Parent profile not found.' })
  async findOne(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: any) {
    const parentProfile = await this.parentsService.findOne(id);
    if (user.role.name === 'PARENT' && parentProfile.email !== user.email) {
      throw new ForbiddenException('Access denied: You can only view your own parent profile.');
    }
    return parentProfile;
  }

  @Roles('ADMIN')
  @Patch(':id')
  @ApiOperation({ summary: 'Update parent profile (Admin Only)' })
  @ApiResponse({ status: 200, description: 'Parent profile successfully updated.' })
  @ApiResponse({ status: 404, description: 'Parent profile not found.' })
  update(@Param('id', ParseIntPipe) id: number, @Body() updateParentDto: UpdateParentDto) {
    return this.parentsService.update(id, updateParentDto);
  }

  @Roles('ADMIN')
  @Delete(':id')
  @ApiOperation({ summary: 'Soft delete parent profile (Admin Only)' })
  @ApiResponse({ status: 200, description: 'Parent profile successfully deleted.' })
  @ApiResponse({ status: 404, description: 'Parent profile not found.' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.parentsService.remove(id);
  }

  @Roles('ADMIN')
  @Post(':id/students')
  @ApiOperation({ summary: 'Link student to parent (Admin Only)' })
  @ApiResponse({ status: 201, description: 'Student successfully linked to parent.' })
  @ApiResponse({ status: 404, description: 'Parent or Student not found.' })
  @ApiResponse({ status: 409, description: 'Link already exists.' })
  linkStudent(@Param('id', ParseIntPipe) parentId: number, @Body() linkStudentDto: LinkStudentDto) {
    return this.parentsService.linkStudent(parentId, linkStudentDto);
  }

  @Roles('ADMIN')
  @Delete(':id/students/:studentId')
  @ApiOperation({ summary: 'Unlink student from parent (Admin Only)' })
  @ApiResponse({ status: 200, description: 'Student successfully unlinked.' })
  @ApiResponse({ status: 404, description: 'Link or Parent not found.' })
  unlinkStudent(
    @Param('id', ParseIntPipe) parentId: number,
    @Param('studentId', ParseIntPipe) studentId: number,
  ) {
    return this.parentsService.unlinkStudent(parentId, studentId);
  }

  @Roles('ADMIN', 'PARENT')
  @Get(':id/students')
  @ApiOperation({ summary: 'View linked students (Admin and Linked Parent)' })
  @ApiResponse({ status: 200, description: 'Return list of linked student profiles.' })
  @ApiResponse({ status: 404, description: 'Parent profile not found.' })
  async getLinkedStudents(@Param('id', ParseIntPipe) parentId: number, @CurrentUser() user: any) {
    const parentProfile = await this.parentsService.findOne(parentId);
    if (user.role.name === 'PARENT' && parentProfile.email !== user.email) {
      throw new ForbiddenException('Access denied: You can only view your own linked children.');
    }
    return this.parentsService.getLinkedStudents(parentId);
  }
}
