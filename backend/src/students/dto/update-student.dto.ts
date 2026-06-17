import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsString, IsOptional, IsDateString, IsEnum, IsBoolean } from 'class-validator';
import { Gender } from './create-student.dto';

export class UpdateStudentDto {
  @ApiProperty({ example: 'R101', description: 'Roll number', required: false })
  @IsString()
  @IsOptional()
  rollNumber?: string;

  @ApiProperty({ example: 'ADM2026001', description: 'Admission number', required: false })
  @IsString()
  @IsOptional()
  admissionNumber?: string;

  @ApiProperty({ enum: Gender, example: Gender.MALE, description: 'Gender', required: false })
  @IsEnum(Gender)
  @IsOptional()
  gender?: Gender;

  @ApiProperty({ example: '2015-05-15', description: 'Date of birth (YYYY-MM-DD)', required: false })
  @IsDateString()
  @IsOptional()
  dateOfBirth?: string;

  @ApiProperty({ example: '2026-06-01', description: 'Admission date (YYYY-MM-DD)', required: false })
  @IsDateString()
  @IsOptional()
  admissionDate?: string;

  @ApiProperty({ example: '123 Main St, Springfield', description: 'Home address', required: false })
  @IsString()
  @IsOptional()
  address?: string;

  @ApiProperty({ example: 'placeholder_student.png', description: 'Profile image path/url', required: false })
  @IsString()
  @IsOptional()
  profileImage?: string;

  @ApiProperty({ example: 1, description: 'ID of the Class', required: false })
  @IsInt()
  @IsOptional()
  classId?: number;

  @ApiProperty({ example: 1, description: 'ID of the Section', required: false })
  @IsInt()
  @IsOptional()
  sectionId?: number;

  @ApiProperty({ example: true, description: 'Student status', required: false })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
