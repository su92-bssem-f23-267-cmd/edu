import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsEnum, IsDateString } from 'class-validator';
import { BaseQueryDto } from '../../common/dto/query.dto';
import { EventType, TargetAudience } from '@prisma/client';

export class CalendarEventQueryDto extends BaseQueryDto {
  @ApiPropertyOptional({ enum: EventType, description: 'Filter by event type' })
  @IsEnum(EventType)
  @IsOptional()
  eventType?: EventType;

  @ApiPropertyOptional({ enum: TargetAudience, description: 'Filter by target audience' })
  @IsEnum(TargetAudience)
  @IsOptional()
  targetAudience?: TargetAudience;

  @ApiPropertyOptional({ description: 'Start date boundary (YYYY-MM-DD)' })
  @IsDateString()
  @IsOptional()
  dateFrom?: string;

  @ApiPropertyOptional({ description: 'End date boundary (YYYY-MM-DD)' })
  @IsDateString()
  @IsOptional()
  dateTo?: string;
}
