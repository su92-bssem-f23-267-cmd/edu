import { PartialType } from '@nestjs/swagger';
import { CreateSmsStudentDto } from './create-sms-student.dto';

export class UpdateSmsStudentDto extends PartialType(CreateSmsStudentDto) {}
