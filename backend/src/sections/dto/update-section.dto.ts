import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsInt, IsOptional, IsBoolean } from 'class-validator';

export class UpdateSectionDto {
  @ApiProperty({ example: 'A', description: 'Name of the section', required: false })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({ example: 1, description: 'ID of the class', required: false })
  @IsInt()
  @IsOptional()
  classId?: number;

  @ApiProperty({ example: 1, description: 'ID of the TeacherProfile assigned as class teacher', required: false })
  @IsInt()
  @IsOptional()
  classTeacherId?: number;

  @ApiProperty({ example: true, description: 'Section status', required: false })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
