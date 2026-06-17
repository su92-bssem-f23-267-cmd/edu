import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsString, IsNotEmpty, IsOptional, IsEnum, IsArray, IsBoolean, Min } from 'class-validator';
import { QuestionType, DifficultyLevel } from '@prisma/client';

export class CreateQuestionDto {
  @ApiProperty({ description: 'Subject ID' })
  @IsInt()
  subjectId: number;

  @ApiPropertyOptional({ description: 'Class ID' })
  @IsInt()
  @IsOptional()
  classId?: number;

  @ApiProperty({ description: 'The question text' })
  @IsString()
  @IsNotEmpty()
  questionText: string;

  @ApiProperty({ enum: QuestionType, description: 'Type of question' })
  @IsEnum(QuestionType)
  questionType: QuestionType;

  @ApiProperty({ enum: DifficultyLevel, description: 'Difficulty level' })
  @IsEnum(DifficultyLevel)
  difficulty: DifficultyLevel;

  @ApiPropertyOptional({ type: [String], description: 'Options for MCQ questions' })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  options?: string[];

  @ApiPropertyOptional({ description: 'Reference/correct answer' })
  @IsString()
  @IsOptional()
  correctAnswer?: string;

  @ApiPropertyOptional({ description: 'Marks/weight for this question', default: 1 })
  @IsInt()
  @Min(1)
  @IsOptional()
  marks?: number;

  @ApiPropertyOptional({ description: 'Is question active', default: true })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
