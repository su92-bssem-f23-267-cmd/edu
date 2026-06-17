import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsInt } from 'class-validator';
import { Type } from 'class-transformer';
import { BaseQueryDto } from '../../common/dto/query.dto';

export class TeacherQueryDto extends BaseQueryDto {
  @ApiPropertyOptional({ description: 'Filter by Qualification name (e.g. M.Sc.)' })
  @IsString()
  @IsOptional()
  qualification?: string;

  @ApiPropertyOptional({ description: 'Filter by Active status' })
  @IsString()
  @IsOptional()
  isActive?: string;

  @ApiPropertyOptional({ description: 'Filter by assigned Subject ID' })
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  subjectId?: number;
}
