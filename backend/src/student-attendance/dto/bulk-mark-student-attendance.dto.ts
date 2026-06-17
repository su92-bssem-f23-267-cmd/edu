import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsEnum, IsString, IsOptional, IsDateString, ValidateNested, ArrayNotEmpty } from 'class-validator';
import { Type } from 'class-transformer';
import { AttendanceStatus } from '@prisma/client';

export class StudentAttendanceRecordDto {
  @ApiProperty({ description: 'ID of the student' })
  @IsInt()
  studentId: number;

  @ApiProperty({ enum: AttendanceStatus, description: 'Attendance status' })
  @IsEnum(AttendanceStatus)
  status: AttendanceStatus;

  @ApiPropertyOptional({ description: 'Remarks' })
  @IsString()
  @IsOptional()
  remarks?: string;
}

export class BulkMarkStudentAttendanceDto {
  @ApiProperty({ description: 'Class ID' })
  @IsInt()
  classId: number;

  @ApiProperty({ description: 'Section ID' })
  @IsInt()
  sectionId: number;

  @ApiProperty({ description: 'Date of attendance (YYYY-MM-DD)' })
  @IsDateString()
  attendanceDate: string;

  @ApiProperty({ type: [StudentAttendanceRecordDto], description: 'List of student attendance records' })
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => StudentAttendanceRecordDto)
  records: StudentAttendanceRecordDto[];
}
