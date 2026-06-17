import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateSettingDto {
  @ApiProperty({ description: 'The new value for the system setting', example: 'Tution-Master Academy' })
  @IsString()
  @IsNotEmpty()
  value: string;
}
