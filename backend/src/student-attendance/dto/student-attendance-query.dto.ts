import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsDateString, IsEnum, IsInt } from 'class-validator';
import { Type } from 'class-transformer';
import { BaseQueryDto } from '../../common/dto/query.dto';
import { AttendanceStatus } from '@prisma/client';

export class StudentAttendanceQueryDto extends BaseQueryDto {
  @ApiPropertyOptional({ description: 'Filter by start date (YYYY-MM-DD)' })
  @IsDateString()
  @IsOptional()
  dateFrom?: string;

  @ApiPropertyOptional({ description: 'Filter by end date (YYYY-MM-DD)' })
  @IsDateString()
  @IsOptional()
  dateTo?: string;

  @ApiPropertyOptional({ enum: AttendanceStatus, description: 'Filter by status' })
  @IsEnum(AttendanceStatus)
  @IsOptional()
  status?: AttendanceStatus;

  @ApiPropertyOptional({ description: 'Filter by class ID' })
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  classId?: number;

  @ApiPropertyOptional({ description: 'Filter by section ID' })
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  sectionId?: number;
}
