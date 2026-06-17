import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional } from 'class-validator';

export class GenerateReportCardsDto {
  @ApiProperty({ description: 'Exam ID' })
  @IsInt()
  examId: number;

  @ApiProperty({ description: 'Class ID' })
  @IsInt()
  classId: number;

  @ApiPropertyOptional({ description: 'Section ID (optional)' })
  @IsInt()
  @IsOptional()
  sectionId?: number;
}
