import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsInt, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';
import { BaseQueryDto } from '../../common/dto/query.dto';
import { InvoiceStatus } from '@prisma/client';

export class InvoiceQueryDto extends BaseQueryDto {
  @ApiPropertyOptional({ description: 'Filter by Student ID' })
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  studentId?: number;

  @ApiPropertyOptional({ enum: InvoiceStatus, description: 'Filter by status' })
  @IsEnum(InvoiceStatus)
  @IsOptional()
  status?: InvoiceStatus;

  @ApiPropertyOptional({ description: 'Filter by Fee Structure ID' })
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  feeStructureId?: number;
}
