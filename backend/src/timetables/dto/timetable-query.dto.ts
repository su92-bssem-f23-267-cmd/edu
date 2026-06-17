import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsEnum, IsInt, IsString } from 'class-validator';
import { Type } from 'class-transformer';
import { BaseQueryDto } from '../../common/dto/query.dto';
import { DayOfWeek } from '@prisma/client';

export class TimetableQueryDto extends BaseQueryDto {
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

  @ApiPropertyOptional({ description: 'Filter by Teacher ID' })
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  teacherId?: number;

  @ApiPropertyOptional({ description: 'Filter by Subject ID' })
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  subjectId?: number;

  @ApiPropertyOptional({ enum: DayOfWeek, description: 'Filter by Day of Week' })
  @IsEnum(DayOfWeek)
  @IsOptional()
  dayOfWeek?: DayOfWeek;

  @ApiPropertyOptional({ description: 'Filter by Academic Year' })
  @IsString()
  @IsOptional()
  academicYear?: string;

  @ApiPropertyOptional({ description: 'Filter by active status' })
  @IsOptional()
  isActive?: string;
}
