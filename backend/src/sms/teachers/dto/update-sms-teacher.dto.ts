import { PartialType } from '@nestjs/swagger';
import { CreateSmsTeacherDto } from './create-sms-teacher.dto';

export class UpdateSmsTeacherDto extends PartialType(CreateSmsTeacherDto) {}
