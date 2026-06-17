import { IsString, IsNotEmpty, IsOptional, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class GlobalSearchDto {
  @ApiProperty({ description: 'The search query string (e.g. name, code, roll number, invoice number)' })
  @IsString()
  @IsNotEmpty()
  q: string;

  @ApiProperty({ required: false, default: 10, description: 'Limit number of results per entity' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number;
}
