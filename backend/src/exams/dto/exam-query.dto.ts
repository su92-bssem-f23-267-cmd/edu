import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsEnum, IsString } from 'class-validator';
import { BaseQueryDto } from '../../common/dto/query.dto';
import { ExamStatus } from '@prisma/client';

export class ExamQueryDto extends BaseQueryDto {
  @ApiPropertyOptional({ description: 'Filter by Academic Year' })
  @IsString()
  @IsOptional()
  academicYear?: string;

  @ApiPropertyOptional({ enum: ExamStatus, description: 'Filter by Exam Status' })
  @IsEnum(ExamStatus)
  @IsOptional()
  status?: ExamStatus;
}
