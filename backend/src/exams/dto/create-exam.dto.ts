import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsISO8601 } from 'class-validator';

export class CreateExamDto {
  @ApiProperty({ description: 'Name of the exam', example: 'Final Term Examination' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({ description: 'Term name/code', example: 'TERM_2' })
  @IsString()
  @IsOptional()
  term?: string;

  @ApiProperty({ description: 'Academic year', example: '2026-2027' })
  @IsString()
  @IsNotEmpty()
  academicYear: string;

  @ApiPropertyOptional({ description: 'Description of the exam' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ description: 'Start date of the exam session (ISO 8601)', example: '2026-06-15T00:00:00.000Z' })
  @IsISO8601()
  startDate: string;

  @ApiProperty({ description: 'End date of the exam session (ISO 8601)', example: '2026-06-25T00:00:00.000Z' })
  @IsISO8601()
  endDate: string;
}
