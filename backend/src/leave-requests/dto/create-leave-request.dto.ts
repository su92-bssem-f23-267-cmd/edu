import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsString, IsOptional, IsDateString, IsInt } from 'class-validator';
import { LeaveType } from '@prisma/client';

export class CreateLeaveRequestDto {
  @ApiPropertyOptional({ description: 'Student profile ID if submitting on behalf of a student' })
  @IsInt()
  @IsOptional()
  studentId?: number;

  @ApiProperty({ enum: LeaveType, description: 'Type of leave requested' })
  @IsEnum(LeaveType)
  leaveType: LeaveType;

  @ApiProperty({ description: 'Start date of leave (YYYY-MM-DD)' })
  @IsDateString()
  startDate: string;

  @ApiProperty({ description: 'End date of leave (YYYY-MM-DD)' })
  @IsDateString()
  endDate: string;

  @ApiProperty({ description: 'Reason for leave request' })
  @IsString()
  reason: string;

  @ApiPropertyOptional({ description: 'URL or key of supporting document' })
  @IsString()
  @IsOptional()
  supportingDocument?: string;

  @ApiPropertyOptional({ description: 'Emergency contact information' })
  @IsString()
  @IsOptional()
  emergencyContact?: string;
}
