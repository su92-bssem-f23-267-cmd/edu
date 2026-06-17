import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsEmail, IsOptional } from 'class-validator';

export class CreateSmsParentDto {
  @ApiProperty({ example: 'Robert Doe' })
  @IsString()
  @IsNotEmpty()
  fatherName: string;

  @ApiProperty({ example: 'Mary Doe' })
  @IsString()
  @IsNotEmpty()
  motherName: string;

  @ApiProperty({ example: 'parent.doe@gmail.com' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: '+1234567899' })
  @IsString()
  @IsNotEmpty()
  phone: string;

  @ApiProperty({ example: 'Engineer', required: false })
  @IsString()
  @IsOptional()
  occupation?: string;

  @ApiProperty({ example: '123 Main St, City', required: false })
  @IsString()
  @IsOptional()
  address?: string;

  @ApiProperty({ example: 'Active', required: false })
  @IsString()
  @IsOptional()
  status?: string;
}
