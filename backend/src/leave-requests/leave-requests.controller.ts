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
import { LeaveRequestsService } from './leave-requests.service';
import { CreateLeaveRequestDto } from './dto/create-leave-request.dto';
import { ReviewLeaveRequestDto } from './dto/review-leave-request.dto';
import { LeaveRequestQueryDto } from './dto/leave-request-query.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Leave Requests')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('leave-requests')
export class LeaveRequestsController {
  constructor(private readonly leaveRequestsService: LeaveRequestsService) {}

  @Roles('ADMIN', 'TEACHER', 'PARENT', 'STUDENT')
  @Post()
  @ApiOperation({ summary: 'Submit a new leave request' })
  @ApiResponse({ status: 201, description: 'Leave request submitted.' })
  @ApiResponse({ status: 400, description: 'Invalid payload dates or requester.' })
  create(@Body() dto: CreateLeaveRequestDto, @CurrentUser() user: any) {
    return this.leaveRequestsService.create(dto, user);
  }

  @Roles('ADMIN', 'TEACHER', 'PARENT', 'STUDENT')
  @Get()
  @ApiOperation({ summary: 'Retrieve leave requests (RBAC filtered)' })
  @ApiResponse({ status: 200, description: 'Return list of leave requests.' })
  findAll(@Query() query: LeaveRequestQueryDto, @CurrentUser() user: any) {
    return this.leaveRequestsService.findAll(query, user);
  }

  @Roles('ADMIN', 'TEACHER', 'PARENT', 'STUDENT')
  @Get(':id')
  @ApiOperation({ summary: 'Get details of a specific leave request' })
  @ApiResponse({ status: 200, description: 'Return leave request details.' })
  @ApiResponse({ status: 404, description: 'Leave request not found.' })
  findOne(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: any) {
    return this.leaveRequestsService.findOne(id, user);
  }

  @Roles('ADMIN', 'TEACHER', 'PARENT', 'STUDENT')
  @Patch(':id')
  @ApiOperation({ summary: 'Update details of a pending leave request' })
  @ApiResponse({ status: 200, description: 'Leave request updated.' })
  @ApiResponse({ status: 400, description: 'Leave request is no longer pending.' })
  @ApiResponse({ status: 404, description: 'Leave request not found.' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CreateLeaveRequestDto,
    @CurrentUser() user: any,
  ) {
    // Partial DTO updates are handled by service mapping
    return this.leaveRequestsService.update(id, dto, user);
  }

  @Roles('ADMIN', 'TEACHER', 'PARENT', 'STUDENT')
  @Delete(':id')
  @ApiOperation({ summary: 'Delete a pending leave request' })
  @ApiResponse({ status: 200, description: 'Leave request deleted.' })
  @ApiResponse({ status: 400, description: 'Leave request is no longer pending.' })
  @ApiResponse({ status: 404, description: 'Leave request not found.' })
  remove(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: any) {
    return this.leaveRequestsService.remove(id, user);
  }

  @Roles('ADMIN')
  @Patch(':id/approve')
  @ApiOperation({ summary: 'Approve a pending leave request (Admin Only)' })
  @ApiResponse({ status: 200, description: 'Leave request approved.' })
  @ApiResponse({ status: 400, description: 'Leave request is already resolved.' })
  @ApiResponse({ status: 404, description: 'Leave request not found.' })
  approve(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ReviewLeaveRequestDto,
    @CurrentUser() user: any,
  ) {
    return this.leaveRequestsService.approve(id, dto.reviewComments || '', user);
  }

  @Roles('ADMIN')
  @Patch(':id/reject')
  @ApiOperation({ summary: 'Reject a pending leave request (Admin Only)' })
  @ApiResponse({ status: 200, description: 'Leave request rejected.' })
  @ApiResponse({ status: 400, description: 'Leave request is already resolved.' })
  @ApiResponse({ status: 404, description: 'Leave request not found.' })
  reject(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ReviewLeaveRequestDto,
    @CurrentUser() user: any,
  ) {
    return this.leaveRequestsService.reject(id, dto.reviewComments || '', user);
  }

  @Roles('ADMIN', 'TEACHER', 'PARENT', 'STUDENT')
  @Patch(':id/cancel')
  @ApiOperation({ summary: 'Cancel own pending leave request' })
  @ApiResponse({ status: 200, description: 'Leave request cancelled.' })
  @ApiResponse({ status: 400, description: 'Leave request is no longer pending.' })
  @ApiResponse({ status: 404, description: 'Leave request not found.' })
  cancel(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: any) {
    return this.leaveRequestsService.cancel(id, user);
  }
}
