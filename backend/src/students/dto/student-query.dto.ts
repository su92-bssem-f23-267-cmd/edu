import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsInt, IsString, IsBoolean } from 'class-validator';
import { Type } from 'class-transformer';
import { BaseQueryDto } from '../../common/dto/query.dto';

export class StudentQueryDto extends BaseQueryDto {
  @ApiPropertyOptional({ description: 'Filter by Class ID' })
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  classId?: number;

  @ApiPropertyOptional({ description: 'Filter by Section ID' })
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  sectionId?: number;

  @ApiPropertyOptional({ description: 'Filter by Gender' })
  @IsString()
  @IsOptional()
  gender?: string;

  @ApiPropertyOptional({ description: 'Filter by Active status' })
  @IsString()
  @IsOptional()
  isActive?: string;
}
