import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class SendMessageDto {
  @ApiProperty({ description: 'Receiver User ID' })
  @IsInt()
  receiverId: number;

  @ApiPropertyOptional({ description: 'Subject of the message', example: 'Homework doubt' })
  @IsString()
  @IsOptional()
  subject?: string;

  @ApiProperty({ description: 'Text content of the message' })
  @IsString()
  @IsNotEmpty()
  content: string;
}
