import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsBoolean } from 'class-validator';

export class UpdateSubjectDto {
  @ApiProperty({ example: 'Mathematics', description: 'Unique name of the subject', required: false })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({ example: 'MATH101', description: 'Unique subject code', required: false })
  @IsString()
  @IsOptional()
  code?: string;

  @ApiProperty({ example: 'Fundamental mathematics course covering algebra and geometry', description: 'Optional subject description', required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ example: true, description: 'Subject active status', required: false })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @ApiProperty({ example: 'Active', description: 'Subject status', required: false })
  @IsString()
  @IsOptional()
  status?: string;
}
