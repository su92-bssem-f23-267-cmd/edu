import { Module } from '@nestjs/common';
import { SmsTeachersModule } from './teachers/sms-teachers.module';
import { SmsClassesModule } from './classes/sms-classes.module';
import { SmsParentsModule } from './parents/sms-parents.module';
import { SmsStudentsModule } from './students/sms-students.module';
import { SmsDashboardModule } from './dashboard/sms-dashboard.module';

@Module({
  imports: [
    SmsTeachersModule,
    SmsClassesModule,
    SmsParentsModule,
    SmsStudentsModule,
    SmsDashboardModule,
  ],
})
export class SmsModule {}
