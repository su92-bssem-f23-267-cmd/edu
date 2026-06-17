import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsString, IsNotEmpty } from 'class-validator';

export class CreateAssignmentDto {
  @ApiProperty({ example: 1, description: 'ID of the TeacherProfile' })
  @IsInt()
  teacherId: number;

  @ApiProperty({ example: 1, description: 'ID of the Subject' })
  @IsInt()
  subjectId: number;

  @ApiProperty({ example: 1, description: 'ID of the Class' })
  @IsInt()
  classId: number;

  @ApiProperty({ example: 1, description: 'ID of the Section' })
  @IsInt()
  sectionId: number;

  @ApiProperty({ example: '2026-2027', description: 'Academic year (e.g. 2026-2027)' })
  @IsString()
  @IsNotEmpty()
  academicYear: string;
}
