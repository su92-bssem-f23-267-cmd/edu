import { PartialType } from '@nestjs/swagger';
import { CreateSmsClassDto } from './create-sms-class.dto';

export class UpdateSmsClassDto extends PartialType(CreateSmsClassDto) {}
