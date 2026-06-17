import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsEnum, IsInt } from 'class-validator';
import { Type } from 'class-transformer';
import { BaseQueryDto } from '../../common/dto/query.dto';
import { TargetAudience } from '@prisma/client';

export class AnnouncementQueryDto extends BaseQueryDto {
  @ApiPropertyOptional({ enum: TargetAudience, description: 'Filter by Target Audience' })
  @IsEnum(TargetAudience)
  @IsOptional()
  targetAudience?: TargetAudience;

  @ApiPropertyOptional({ description: 'Filter by Class ID' })
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  classId?: number;
}
