import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsInt, Min, IsOptional } from 'class-validator';

export class CreateClassDto {
  @ApiProperty({ example: 'Grade 5', description: 'Unique name of the class' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'Fifth grade primary education class', description: 'Optional description of the class', required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ example: 30, description: 'Maximum student capacity for the class' })
  @IsInt()
  @Min(1, { message: 'Capacity must be at least 1.' })
  capacity: number;

  @ApiProperty({ example: 'A', description: 'Section name', required: false })
  @IsString()
  @IsOptional()
  section?: string;

  @ApiProperty({ example: '1', description: 'Class teacher ID', required: false })
  @IsOptional()
  classTeacherId?: any;

  @ApiProperty({ example: 'Active', description: 'Class status', required: false })
  @IsString()
  @IsOptional()
  status?: string;
}
