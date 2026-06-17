import { ApiProperty } from '@nestjs/swagger';
import { IsString, Matches, MinLength } from 'class-validator';

export class ChangePasswordDto {
  @ApiProperty({ example: 'OldPassword@123', description: 'Current password' })
  @IsString()
  @MinLength(8, { message: 'Old password must be at least 8 characters.' })
  oldPassword: string;

  @ApiProperty({ example: 'NewPassword@123', description: 'New secure password' })
  @IsString()
  @MinLength(8, { message: 'New password must be at least 8 characters long.' })
  newPassword: string;
}
