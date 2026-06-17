import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsEnum, IsString, IsNotEmpty, Matches } from 'class-validator';
import { DayOfWeek } from '@prisma/client';

export class CreateTimetableDto {
  @ApiProperty({ description: 'Class ID' })
  @IsInt()
  classId: number;

  @ApiProperty({ description: 'Section ID' })
  @IsInt()
  sectionId: number;

  @ApiProperty({ description: 'Subject ID' })
  @IsInt()
  subjectId: number;

  @ApiProperty({ description: 'Teacher ID' })
  @IsInt()
  teacherId: number;

  @ApiProperty({ description: 'Classroom description/number' })
  @IsString()
  @IsNotEmpty()
  classroom: string;

  @ApiProperty({ enum: DayOfWeek, description: 'Day of week' })
  @IsEnum(DayOfWeek)
  dayOfWeek: DayOfWeek;

  @ApiProperty({ description: 'Start time (HH:MM format)', example: '09:00' })
  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, {
    message: 'Start time must be in HH:MM format.',
  })
  startTime: string;

  @ApiProperty({ description: 'End time (HH:MM format)', example: '10:00' })
  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, {
    message: 'End time must be in HH:MM format.',
  })
  endTime: string;

  @ApiProperty({ description: 'Academic Year', example: '2026-2027' })
  @IsString()
  @IsNotEmpty()
  academicYear: string;
}
