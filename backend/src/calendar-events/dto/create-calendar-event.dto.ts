import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsString, IsNotEmpty, IsOptional, IsDateString, IsBoolean } from 'class-validator';
import { EventType, TargetAudience } from '@prisma/client';

export class CreateCalendarEventDto {
  @ApiProperty({ description: 'Event title' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiPropertyOptional({ description: 'Description of the event' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ enum: EventType, description: 'Type of event' })
  @IsEnum(EventType)
  eventType: EventType;

  @ApiProperty({ description: 'Start date/time of event (ISO Date String)' })
  @IsDateString()
  startDate: string;

  @ApiProperty({ description: 'End date/time of event (ISO Date String)' })
  @IsDateString()
  endDate: string;

  @ApiPropertyOptional({ description: 'Event location' })
  @IsString()
  @IsOptional()
  location?: string;

  @ApiPropertyOptional({ description: 'Is it an all day event?', default: false })
  @IsBoolean()
  @IsOptional()
  isAllDay?: boolean;

  @ApiProperty({ enum: TargetAudience, description: 'Target audience' })
  @IsEnum(TargetAudience)
  targetAudience: TargetAudience;
}
