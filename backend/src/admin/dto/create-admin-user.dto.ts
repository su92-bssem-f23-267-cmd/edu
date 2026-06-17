// src/admin/dto/create-admin-user.dto.ts
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class CreateAdminUserDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  role: string; // Expected values: ADMIN, TEACHER, STUDENT, PARENT
}
