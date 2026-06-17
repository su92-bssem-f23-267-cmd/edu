import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsInt, IsOptional } from 'class-validator';

export class CreateSectionDto {
  @ApiProperty({ example: 'A', description: 'Name of the section (e.g. A, B, C)' })
  @IsString()
  name: string;

  @ApiProperty({ example: 1, description: 'ID of the class this section belongs to' })
  @IsInt()
  classId: number;

  @ApiProperty({ example: 1, description: 'Optional ID of the TeacherProfile assigned as class teacher', required: false })
  @IsInt()
  @IsOptional()
  classTeacherId?: number;
}
