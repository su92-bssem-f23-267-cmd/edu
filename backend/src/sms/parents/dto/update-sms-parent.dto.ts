import { PartialType } from '@nestjs/swagger';
import { CreateSmsParentDto } from './create-sms-parent.dto';

export class UpdateSmsParentDto extends PartialType(CreateSmsParentDto) {}
