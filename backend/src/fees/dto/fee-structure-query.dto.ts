import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsInt, IsString, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';
import { BaseQueryDto } from '../../common/dto/query.dto';
import { FeeFrequency } from '@prisma/client';

export class FeeStructureQueryDto extends BaseQueryDto {
  @ApiPropertyOptional({ description: 'Filter by Class ID' })
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  classId?: number;

  @ApiPropertyOptional({ description: 'Filter by Academic Year' })
  @IsString()
  @IsOptional()
  academicYear?: string;

  @ApiPropertyOptional({ enum: FeeFrequency, description: 'Filter by Frequency' })
  @IsEnum(FeeFrequency)
  @IsOptional()
  frequency?: FeeFrequency;
}
