import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsInt } from 'class-validator';
import { Type } from 'class-transformer';
import { BaseQueryDto } from '../../common/dto/query.dto';

export class PaymentQueryDto extends BaseQueryDto {
  @ApiPropertyOptional({ description: 'Filter by Invoice ID' })
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  invoiceId?: number;

  @ApiPropertyOptional({ description: 'Filter by Recorder User ID' })
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  recordedBy?: number;
}
