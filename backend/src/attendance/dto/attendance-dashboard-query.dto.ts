import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsDateString } from 'class-validator';
import { BaseQueryDto } from '../../common/dto/query.dto';

export class AttendanceDashboardQueryDto extends BaseQueryDto {
  @ApiPropertyOptional({ description: 'Date for dashboard stats (YYYY-MM-DD)' })
  @IsDateString()
  @IsOptional()
  date?: string;
}
