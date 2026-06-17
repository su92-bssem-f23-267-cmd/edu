import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsDateString, IsEnum } from 'class-validator';
import { TeacherGender } from './create-teacher.dto';

export class UpdateTeacherDto {
  @ApiProperty({ example: 'EMP2026001', description: 'Globally unique Employee ID', required: false })
  @IsString()
  @IsOptional()
  employeeId?: string;

  @ApiProperty({ example: 'M.Sc. in Computer Science', description: 'Academic qualification', required: false })
  @IsString()
  @IsOptional()
  qualification?: string;

  @ApiProperty({ example: '2026-06-01', description: 'Joining date (YYYY-MM-DD)', required: false })
  @IsDateString()
  @IsOptional()
  joiningDate?: string;

  @ApiProperty({ enum: TeacherGender, example: TeacherGender.FEMALE, description: 'Gender', required: false })
  @IsString()
  @IsOptional()
  gender?: string;

  @ApiProperty({ example: '1990-04-12', description: 'Date of birth (YYYY-MM-DD)', required: false })
  @IsDateString()
  @IsOptional()
  dateOfBirth?: string;

  @ApiProperty({ example: '456 Oak Ave, Springfield', description: 'Home address', required: false })
  @IsString()
  @IsOptional()
  address?: string;

  @ApiProperty({ example: 'placeholder_teacher.png', description: 'Profile image path/url', required: false })
  @IsString()
  @IsOptional()
  profileImage?: string;

  @ApiProperty({ example: 'placeholder_teacher.png', description: 'Profile image path/url (alternative field)', required: false })
  @IsString()
  @IsOptional()
  profilePicture?: string;

  @ApiProperty({ example: 'Active', description: 'Teacher status', required: false })
  @IsString()
  @IsOptional()
  status?: string;
}
