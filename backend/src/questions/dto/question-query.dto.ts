import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsInt, IsEnum, IsString } from 'class-validator';
import { Type } from 'class-transformer';
import { BaseQueryDto } from '../../common/dto/query.dto';
import { QuestionType, DifficultyLevel } from '@prisma/client';

export class QuestionQueryDto extends BaseQueryDto {
  @ApiPropertyOptional({ description: 'Filter by Subject ID' })
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  subjectId?: number;

  @ApiPropertyOptional({ description: 'Filter by Class ID' })
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  classId?: number;

  @ApiPropertyOptional({ enum: QuestionType, description: 'Filter by Question Type' })
  @IsEnum(QuestionType)
  @IsOptional()
  questionType?: QuestionType;

  @ApiPropertyOptional({ enum: DifficultyLevel, description: 'Filter by Difficulty Level' })
  @IsEnum(DifficultyLevel)
  @IsOptional()
  difficulty?: DifficultyLevel;

  @ApiPropertyOptional({ description: 'Filter by active status (true/false)' })
  @IsString()
  @IsOptional()
  isActive?: string;
}
