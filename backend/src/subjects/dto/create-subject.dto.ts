import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class CreateSubjectDto {
  @ApiProperty({ example: 'Mathematics', description: 'Unique name of the subject' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'MATH101', description: 'Unique subject code' })
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiProperty({ example: 'Fundamental mathematics course covering algebra and geometry', description: 'Optional subject description', required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ example: 'Active', description: 'Subject status', required: false })
  @IsString()
  @IsOptional()
  status?: string;
}
