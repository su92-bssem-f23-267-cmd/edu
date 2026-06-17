import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsString, IsNotEmpty, IsOptional, IsDateString, IsEnum } from 'class-validator';

export enum Gender {
  MALE = 'MALE',
  FEMALE = 'FEMALE',
  OTHER = 'OTHER',
}

export class CreateStudentDto {
  @ApiProperty({ example: 1, description: 'ID of the User', required: false })
  @IsInt()
  @IsOptional()
  userId?: number;

  @ApiProperty({ example: 'R101', description: 'Roll number, unique within a section' })
  @IsString()
  @IsNotEmpty()
  rollNumber: string;

  @ApiProperty({ example: 'ADM2026001', description: 'Admission number, globally unique', required: false })
  @IsString()
  @IsOptional()
  admissionNumber?: string;

  @ApiProperty({ enum: Gender, example: Gender.MALE, description: 'Gender' })
  @IsEnum(Gender)
  gender: Gender;

  @ApiProperty({ example: '2015-05-15', description: 'Date of birth (YYYY-MM-DD)' })
  @IsDateString()
  dateOfBirth: string;

  @ApiProperty({ example: '2026-06-01', description: 'Admission date (YYYY-MM-DD)' })
  @IsDateString()
  admissionDate: string;

  @ApiProperty({ example: '123 Main St, Springfield', description: 'Home address', required: false })
  @IsString()
  @IsOptional()
  address?: string;

  @ApiProperty({ example: 'placeholder_student.png', description: 'Profile image path/url', required: false })
  @IsString()
  @IsOptional()
  profileImage?: string;

  @ApiProperty({ example: 1, description: 'ID of the Class' })
  @IsInt()
  classId: number;

  @ApiProperty({ example: 1, description: 'ID of the Section', required: false })
  @IsInt()
  @IsOptional()
  sectionId?: number;

  // Whitelisted optional fields from frontend
  @ApiProperty({ example: 'John Doe', description: 'Student Full Name', required: false })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({ example: 'johndoe@school.com', description: 'Student Email', required: false })
  @IsString()
  @IsOptional()
  email?: string;

  @ApiProperty({ example: 'A', description: 'Section name as string', required: false })
  @IsString()
  @IsOptional()
  section?: string;

  @ApiProperty({ example: '+15550123456', description: 'Contact number', required: false })
  @IsString()
  @IsOptional()
  contactNumber?: string;

  @ApiProperty({ example: '1', description: 'Parent ID as string or number', required: false })
  @IsOptional()
  parentId?: any;

  @ApiProperty({ example: 'Active', description: 'Student status', required: false })
  @IsString()
  @IsOptional()
  status?: string;
}
