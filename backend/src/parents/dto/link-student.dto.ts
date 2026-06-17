import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsString, IsNotEmpty, IsBoolean, IsOptional } from 'class-validator';

export class LinkStudentDto {
  @ApiProperty({ example: 1, description: 'ID of the StudentProfile to link' })
  @IsInt()
  studentId: number;

  @ApiProperty({ example: 'Father', description: 'Relationship type (e.g. Father, Mother, Guardian)' })
  @IsString()
  @IsNotEmpty()
  relationship: string;

  @ApiProperty({ example: true, description: 'Is the parent the primary guardian?', required: false, default: false })
  @IsBoolean()
  @IsOptional()
  isPrimaryGuardian?: boolean;
}
