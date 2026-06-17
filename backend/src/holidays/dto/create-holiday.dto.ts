import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsDateString, IsBoolean } from 'class-validator';

export class CreateHolidayDto {
  @ApiProperty({ description: 'Holiday title' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiPropertyOptional({ description: 'Holiday description' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ description: 'Date of the holiday (YYYY-MM-DD)' })
  @IsDateString()
  holidayDate: string;

  @ApiPropertyOptional({ description: 'Does this holiday recur annually?', default: false })
  @IsBoolean()
  @IsOptional()
  isRecurring?: boolean;
}
