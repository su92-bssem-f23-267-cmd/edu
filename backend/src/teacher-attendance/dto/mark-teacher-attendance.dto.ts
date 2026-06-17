import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsEnum, IsString, IsOptional, IsDateString } from 'class-validator';
import { AttendanceStatus } from '@prisma/client';

export class MarkTeacherAttendanceDto {
  @ApiProperty({ description: 'ID of the teacher' })
  @IsInt()
  teacherId: number;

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
