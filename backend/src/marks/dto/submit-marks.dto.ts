import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsNumber, IsBoolean, IsString, IsOptional, ValidateNested, ArrayNotEmpty, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export class StudentMarkEntryDto {
  @ApiProperty({ description: 'Student Profile ID' })
  @IsInt()
  studentId: number;

  @ApiProperty({ description: 'Marks obtained by the student', example: 85.5 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  marksObtained: number;

  @ApiPropertyOptional({ description: 'Is student absent from the exam', default: false })
  @IsBoolean()
  @IsOptional()
  isAbsent?: boolean;

  @ApiPropertyOptional({ description: 'Remarks' })
  @IsString()
  @IsOptional()
  remarks?: string;
}

export class SubmitMarksDto {
  @ApiProperty({ description: 'Exam Schedule ID' })
  @IsInt()
  examScheduleId: number;

  @ApiProperty({ type: [StudentMarkEntryDto], description: 'List of student marks' })
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => StudentMarkEntryDto)
  marks: StudentMarkEntryDto[];
}
