import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { ExamStatus } from '@prisma/client';

export class UpdateExamStatusDto {
  @ApiProperty({ enum: ExamStatus, description: 'New status for the exam' })
  @IsEnum(ExamStatus)
  status: ExamStatus;
}
