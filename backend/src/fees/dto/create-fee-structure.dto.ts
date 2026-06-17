import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsNumber, IsInt, IsOptional, IsEnum, Min } from 'class-validator';
import { FeeFrequency } from '@prisma/client';

export class CreateFeeStructureDto {
  @ApiProperty({ description: 'Name of the fee item', example: 'Tuition Fee' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'Amount for the fee item', example: 1500.00 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  amount: number;

  @ApiPropertyOptional({ description: 'Class ID (if null, applies to all classes)' })
  @IsInt()
  @IsOptional()
  classId?: number;

  @ApiProperty({ description: 'Academic year', example: '2026-2027' })
  @IsString()
  @IsNotEmpty()
  academicYear: string;

  @ApiProperty({ enum: FeeFrequency, description: 'Billing frequency' })
  @IsEnum(FeeFrequency)
  frequency: FeeFrequency;
}
