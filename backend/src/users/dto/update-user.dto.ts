import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNumber, IsOptional, IsString, MinLength, IsBoolean } from 'class-validator';

export class UpdateUserDto {
  @ApiProperty({ example: 'teacher@school.com', description: 'Unique email address', required: false })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiProperty({ example: 'John', description: 'First name', required: false })
  @IsString()
  @IsOptional()
  @MinLength(1, { message: 'First name cannot be empty.' })
  firstName?: string;

  @ApiProperty({ example: 'Doe', description: 'Last name', required: false })
  @IsString()
  @IsOptional()
  @MinLength(1, { message: 'Last name cannot be empty.' })
  lastName?: string;

  @ApiProperty({ example: '+1234567890', description: 'Phone number', required: false })
  @IsString()
  @IsOptional()
  phoneNumber?: string;

  @ApiProperty({ example: 2, description: 'Role ID (1 = ADMIN, 2 = TEACHER, 3 = STUDENT, 4 = PARENT)', required: false })
  @IsNumber()
  @IsOptional()
  roleId?: number;

  @ApiProperty({ example: true, description: 'User active status', required: false })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
