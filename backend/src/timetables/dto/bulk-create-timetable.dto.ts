import { ApiProperty } from '@nestjs/swagger';
import { ValidateNested, ArrayNotEmpty } from 'class-validator';
import { Type } from 'class-transformer';
import { CreateTimetableDto } from './create-timetable.dto';

export class BulkCreateTimetableDto {
  @ApiProperty({ type: [CreateTimetableDto], description: 'List of timetable slots' })
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => CreateTimetableDto)
  slots: CreateTimetableDto[];
}
