import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional } from 'class-validator';

export class GenerateResultsDto {
  @ApiProperty({ description: 'Exam ID to calculate results for' })
  @IsInt()
  examId: number;

  @ApiProperty({ description: 'Class ID to run calculations for' })
  @IsInt()
  classId: number;

  @ApiPropertyOptional({ description: 'Section ID (optional)' })
  @IsInt()
  @IsOptional()
  sectionId?: number;
}
