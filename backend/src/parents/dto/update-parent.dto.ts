import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsArray } from 'class-validator';

export class UpdateParentDto {
  @ApiProperty({ example: 'Software Engineer', description: 'Occupation', required: false })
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

  @ApiProperty({ example: 'John Watson', description: 'Guardian Name', required: false })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({ example: 'john.watson@gmail.com', description: 'Guardian Email', required: false })
  @IsString()
  @IsOptional()
  email?: string;

  @ApiProperty({ example: '+1555019900', description: 'Guardian Phone Number', required: false })
  @IsString()
  @IsOptional()
  phoneNumber?: string;

  @ApiProperty({ example: ['1', '2'], description: 'Linked children student IDs', required: false })
  @IsArray()
  @IsOptional()
  childrenIds?: any[];
}
