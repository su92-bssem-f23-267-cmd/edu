import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsString, IsOptional } from 'class-validator';

export class UpdateAssignmentDto {
  @ApiProperty({ example: 1, description: 'ID of the TeacherProfile', required: false })
  @IsInt()
  @IsOptional()
  teacherId?: number;

  @ApiProperty({ example: 1, description: 'ID of the Subject', required: false })
  @IsInt()
  @IsOptional()
  subjectId?: number;

  @ApiProperty({ example: 1, description: 'ID of the Class', required: false })
  @IsInt()
  @IsOptional()
  classId?: number;

  @ApiProperty({ example: 1, description: 'ID of the Section', required: false })
  @IsInt()
  @IsOptional()
  sectionId?: number;

  @ApiProperty({ example: '2026-2027', description: 'Academic year', required: false })
  @IsString()
  @IsOptional()
  academicYear?: string;
}
