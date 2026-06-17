import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsString, IsNotEmpty, IsOptional, IsISO8601, Matches, Min } from 'class-validator';

export class CreateExamScheduleDto {
  @ApiProperty({ description: 'Exam ID' })
  @IsInt()
  examId: number;

  @ApiProperty({ description: 'Class ID' })
  @IsInt()
  classId: number;

  @ApiPropertyOptional({ description: 'Section ID (optional, class-wide if null)' })
  @IsInt()
  @IsOptional()
  sectionId?: number;

  @ApiProperty({ description: 'Subject ID' })
  @IsInt()
  subjectId: number;

  @ApiProperty({ description: 'Exam Date (ISO 8601)', example: '2026-06-18T00:00:00.000Z' })
  @IsISO8601()
  examDate: string;

  @ApiProperty({ description: 'Start time (HH:MM format)', example: '09:00' })
  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, {
    message: 'Start time must be in HH:MM format.',
  })
  startTime: string;

  @ApiProperty({ description: 'End time (HH:MM format)', example: '12:00' })
  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, {
    message: 'End time must be in HH:MM format.',
  })
  endTime: string;

  @ApiPropertyOptional({ description: 'Classroom description/number' })
  @IsString()
  @IsOptional()
  classroom?: string;

  @ApiPropertyOptional({ description: 'Maximum marks for this slot', default: 100 })
  @IsInt()
  @Min(1)
  @IsOptional()
  maxMarks?: number;

  @ApiPropertyOptional({ description: 'Passing marks for this slot', default: 40 })
  @IsInt()
  @Min(1)
  @IsOptional()
  passingMarks?: number;
}
