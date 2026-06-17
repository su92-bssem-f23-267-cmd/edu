import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional } from 'class-validator';

export class UpdateReportCardRemarksDto {
  @ApiPropertyOptional({ description: 'Remarks by the class teacher' })
  @IsString()
  @IsOptional()
  teacherRemarks?: string;

  @ApiPropertyOptional({ description: 'Remarks by the principal' })
  @IsString()
  @IsOptional()
  principalRemarks?: string;
}
