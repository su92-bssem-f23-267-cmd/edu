import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsEnum, IsOptional, IsInt } from 'class-validator';
import { TargetAudience } from '@prisma/client';

export class CreateAnnouncementDto {
  @ApiProperty({ description: 'Title of the announcement', example: 'Summer Camp 2026 Registration' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ description: 'Content of the announcement' })
  @IsString()
  @IsNotEmpty()
  content: string;

  @ApiProperty({ enum: TargetAudience, description: 'Audience to target' })
  @IsEnum(TargetAudience)
  targetAudience: TargetAudience;

  @ApiPropertyOptional({ description: 'Class ID if targetAudience is SPECIFIC_CLASS' })
  @IsInt()
  @IsOptional()
  classId?: number;
}
