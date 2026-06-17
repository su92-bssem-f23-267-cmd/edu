import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsInt, IsOptional, IsDateString } from 'class-validator';

export class CreateSmsStudentDto {
  @ApiProperty({ example: 'Alice' })
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @ApiProperty({ example: 'Doe' })
  @IsString()
  @IsNotEmpty()
  lastName: string;

  @ApiProperty({ example: 'Female' })
  @IsString()
  @IsNotEmpty()
  gender: string;

  @ApiProperty({ example: '2015-08-20' })
  @IsDateString()
  @IsNotEmpty()
  dateOfBirth: string;

  @ApiProperty({ example: 'O+', required: false })
  @IsString()
  @IsOptional()
  bloodGroup?: string;

  @ApiProperty({ example: '123 Main St, City', required: false })
  @IsString()
  @IsOptional()
  address?: string;

  @ApiProperty({ example: 'alice.png', required: false })
  @IsString()
  @IsOptional()
  photo?: string;

  @ApiProperty({ example: 'Active', required: false })
  @IsString()
  @IsOptional()
  status?: string;

  @ApiProperty({ example: 1 })
  @IsInt()
  @IsNotEmpty()
  classId: number;

  @ApiProperty({ example: 1 })
  @IsInt()
  @IsNotEmpty()
  parentId: number;
}
