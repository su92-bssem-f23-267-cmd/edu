import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsString, IsOptional, IsArray } from 'class-validator';

export class CreateParentDto {
  @ApiProperty({ example: 3, description: 'ID of the corresponding User account', required: false })
  @IsInt()
  @IsOptional()
  userId?: number;

  @ApiProperty({ example: 'Software Engineer', description: 'Occupation of the parent/guardian', required: false })
  @IsString()
  @IsOptional()
  occupation?: string;

  @ApiProperty({ example: '789 Pine Rd, Springfield', description: 'Address', required: false })
  @IsString()
  @IsOptional()
  address?: string;

  @ApiProperty({ example: 'Authorized to pick up student after class', description: 'Relationship or access notes', required: false })
  @IsString()
  @IsOptional()
  relationshipNotes?: string;

  @ApiProperty({ example: 'Jane Smith', description: 'Name of emergency contact', required: false })
  @IsString()
  @IsOptional()
  emergencyContactName?: string;

  @ApiProperty({ example: '+1987654321', description: 'Phone number of emergency contact', required: false })
  @IsString()
  @IsOptional()
  emergencyContactPhone?: string;

  // Whitelisted optional fields from frontend onboarding form
  @ApiProperty({ example: 'John Doe Sr.', description: 'Guardian Full Name', required: false })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({ example: 'guardian@school.com', description: 'Guardian Email', required: false })
  @IsString()
  @IsOptional()
  email?: string;

  @ApiProperty({ example: '+15550189922', description: 'Guardian Phone Number', required: false })
  @IsString()
  @IsOptional()
  phoneNumber?: string;

  @ApiProperty({ example: ['1', '2'], description: 'Linked student profile IDs', required: false })
  @IsArray()
  @IsOptional()
  childrenIds?: any[];
}
