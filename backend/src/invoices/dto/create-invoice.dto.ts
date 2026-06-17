import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsISO8601, IsOptional } from 'class-validator';

export class CreateInvoiceDto {
  @ApiPropertyOptional({ description: 'Target Student ID' })
  @IsInt()
  @IsOptional()
  studentId?: number;

  @ApiPropertyOptional({ description: 'Target Class ID (if studentId is null, bulk invoice for class)' })
  @IsInt()
  @IsOptional()
  classId?: number;

  @ApiProperty({ description: 'Fee Structure ID' })
  @IsInt()
  feeStructureId: number;

  @ApiProperty({ description: 'Due Date of the invoice (ISO 8601)', example: '2026-06-30T00:00:00.000Z' })
  @IsISO8601()
  dueDate: string;
}
