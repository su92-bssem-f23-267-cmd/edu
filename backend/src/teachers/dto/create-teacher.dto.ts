import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsString, IsNotEmpty, IsOptional, IsDateString, IsEnum, IsArray } from 'class-validator';

export enum TeacherGender {
  MALE = 'MALE',
  FEMALE = 'FEMALE',
  OTHER = 'OTHER',
}

export class CreateTeacherDto {
  @ApiProperty({ example: 2, description: 'ID of the corresponding User account', required: false })
  @IsInt()
  @IsOptional()
  userId?: number;

  @ApiProperty({ example: 'EMP2026001', description: 'Globally unique Employee ID' })
  @IsString()
  @IsNotEmpty()
  employeeId: string;

  @ApiProperty({ example: 'M.Sc. in Computer Science', description: 'Academic qualification details' })
  @IsString()
  @IsNotEmpty()
  qualification: string;

  @ApiProperty({ example: '2026-06-01', description: 'Joining date (YYYY-MM-DD)' })
  @IsDateString()
  joiningDate: string;

  @ApiProperty({ enum: TeacherGender, example: TeacherGender.FEMALE, description: 'Gender' })
  @IsString()
  gender: string;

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

  // Whitelisted optional fields from frontend
  @ApiProperty({ example: 'Richard Feynman', description: 'Teacher Full Name', required: false })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({ example: 'feynman@school.com', description: 'Teacher Email Address', required: false })
  @IsString()
  @IsOptional()
  email?: string;

  @ApiProperty({ example: '+15550189933', description: 'Teacher Phone Number', required: false })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiProperty({ example: 'Science', description: 'Teacher Department', required: false })
  @IsString()
  @IsOptional()
  department?: string;

  @ApiProperty({ example: ['Physics', 'Thermodynamics'], description: 'Assigned subjects list', required: false })
  @IsArray()
  @IsOptional()
  subjects?: string[];

  @ApiProperty({ example: 'Active', description: 'Teacher status', required: false })
  @IsString()
  @IsOptional()
  status?: string;
}
