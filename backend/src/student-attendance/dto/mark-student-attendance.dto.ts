import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsEnum, IsString, IsOptional, IsDateString } from 'class-validator';
import { AttendanceStatus } from '@prisma/client';

export class MarkStudentAttendanceDto {
  @ApiProperty({ description: 'ID of the student' })
  @IsInt()
  studentId: number;

  @ApiProperty({ description: 'Class ID' })
  @IsInt()
  classId: number;

  @ApiProperty({ description: 'Section ID' })
  @IsInt()
  sectionId: number;

  @ApiProperty({ description: 'Date of attendance (YYYY-MM-DD)' })
  @IsDateString()
  attendanceDate: string;

  @ApiProperty({ enum: AttendanceStatus, description: 'Attendance status' })
  @IsEnum(AttendanceStatus)
  status: AttendanceStatus;

  @ApiPropertyOptional({ description: 'Optional remarks' })
  @IsString()
  @IsOptional()
  remarks?: string;
}
