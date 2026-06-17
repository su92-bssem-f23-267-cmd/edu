import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional } from 'class-validator';

export class ReviewLeaveRequestDto {
  @ApiPropertyOptional({ description: 'Comments by the reviewer' })
  @IsString()
  @IsOptional()
  reviewComments?: string;
}
