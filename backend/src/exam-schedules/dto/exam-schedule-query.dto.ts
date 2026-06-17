import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsInt } from 'class-validator';
import { Type } from 'class-transformer';
import { BaseQueryDto } from '../../common/dto/query.dto';

export class ExamScheduleQueryDto extends BaseQueryDto {
  @ApiPropertyOptional({ description: 'Filter by Exam ID' })
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  examId?: number;

  @ApiPropertyOptional({ description: 'Filter by Class ID' })
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  classId?: number;

  @ApiPropertyOptional({ description: 'Filter by Section ID' })
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  sectionId?: number;

  @ApiPropertyOptional({ description: 'Filter by Subject ID' })
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  subjectId?: number;
}
