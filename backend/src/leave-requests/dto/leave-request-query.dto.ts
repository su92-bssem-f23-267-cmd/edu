import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsDateString, IsEnum, IsInt } from 'class-validator';
import { Type } from 'class-transformer';
import { BaseQueryDto } from '../../common/dto/query.dto';
import { LeaveType, LeaveStatus } from '@prisma/client';

export class LeaveRequestQueryDto extends BaseQueryDto {
  @ApiPropertyOptional({ enum: LeaveType, description: 'Filter by leave type' })
  @IsEnum(LeaveType)
  @IsOptional()
  leaveType?: LeaveType;

  @ApiPropertyOptional({ enum: LeaveStatus, description: 'Filter by request status' })
  @IsEnum(LeaveStatus)
  @IsOptional()
  status?: LeaveStatus;

  @ApiPropertyOptional({ description: 'Filter by student ID (Admin/Parent)' })
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  studentId?: number;

  @ApiPropertyOptional({ description: 'Filter by teacher ID (Admin only)' })
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  teacherId?: number;

  @ApiPropertyOptional({ description: 'Filter by start date boundary (YYYY-MM-DD)' })
  @IsDateString()
  @IsOptional()
  dateFrom?: string;

  @ApiPropertyOptional({ description: 'Filter by end date boundary (YYYY-MM-DD)' })
  @IsDateString()
  @IsOptional()
  dateTo?: string;
}
