import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsInt } from 'class-validator';
import { Type } from 'class-transformer';
import { BaseQueryDto } from '../../common/dto/query.dto';

export class MarkQueryDto extends BaseQueryDto {
  @ApiPropertyOptional({ description: 'Filter by Exam Schedule ID' })
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  examScheduleId?: number;

  @ApiPropertyOptional({ description: 'Filter by Student ID' })
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  studentId?: number;

  @ApiPropertyOptional({ description: 'Filter by Class ID' })
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  classId?: number;

  @ApiPropertyOptional({ description: 'Filter by Subject ID' })
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  subjectId?: number;
}
