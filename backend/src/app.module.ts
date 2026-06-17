import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import configuration, { validate } from './config/configuration';
import { PrismaModule } from './prisma/prisma.module';
import { LoggerModule } from './logger/logger.module';
import { MailModule } from './mail/mail.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { ClassesModule } from './classes/classes.module';
import { SectionsModule } from './sections/sections.module';
import { SubjectsModule } from './subjects/subjects.module';
import { TeacherAssignmentsModule } from './teacher-assignments/teacher-assignments.module';
import { StudentsModule } from './students/students.module';
import { TeachersModule } from './teachers/teachers.module';
import { ParentsModule } from './parents/parents.module';
import { EventsModule } from './common/events/events.module';
import { StudentAttendanceModule } from './student-attendance/student-attendance.module';
import { TeacherAttendanceModule } from './teacher-attendance/teacher-attendance.module';
import { LeaveRequestsModule } from './leave-requests/leave-requests.module';
import { AttendanceReportsModule } from './attendance-reports/attendance-reports.module';
import { AttendanceAnalyticsModule } from './attendance-analytics/attendance-analytics.module';
import { AttendanceModule } from './attendance/attendance.module';
import { TimetablesModule } from './timetables/timetables.module';
import { CalendarEventsModule } from './calendar-events/calendar-events.module';
import { HolidaysModule } from './holidays/holidays.module';
import { ScheduleAnalyticsModule } from './schedule-analytics/schedule-analytics.module';
import { ExamsModule } from './exams/exams.module';
import { ExamSchedulesModule } from './exam-schedules/exam-schedules.module';
import { QuestionsModule } from './questions/questions.module';
import { MarksModule } from './marks/marks.module';
import { ResultsModule } from './results/results.module';
import { ReportCardsModule } from './report-cards/report-cards.module';
import { FeesModule } from './fees/fees.module';
import { InvoicesModule } from './invoices/invoices.module';
import { PaymentsModule } from './payments/payments.module';
import { NotificationsModule } from './notifications/notifications.module';
import { AnnouncementsModule } from './announcements/announcements.module';
import { MessagesModule } from './messages/messages.module';
import { CacheModule } from './common/cache/cache.module';
import { SettingsModule } from './settings/settings.module';
import { AuditLogsModule } from './audit-logs/audit-logs.module';
import { UploadsModule } from './uploads/uploads.module';
import { SearchModule } from './search/search.module';
import { ReportsModule } from './reports/reports.module';
import { SmsModule } from './sms/sms.module';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { RolesGuard } from './common/guards/roles.guard';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      validate,
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 100,
      },
    ]),
    PrismaModule,
    LoggerModule,
    MailModule,
    UsersModule,
    AuthModule,
    ClassesModule,
    SectionsModule,
    SubjectsModule,
    TeacherAssignmentsModule,
    StudentsModule,
    TeachersModule,
    ParentsModule,
    EventsModule,
    StudentAttendanceModule,
    TeacherAttendanceModule,
    LeaveRequestsModule,
    AttendanceReportsModule,
    AttendanceAnalyticsModule,
    AttendanceModule,
    TimetablesModule,
    CalendarEventsModule,
    HolidaysModule,
    ScheduleAnalyticsModule,
    ExamsModule,
    ExamSchedulesModule,
    QuestionsModule,
    MarksModule,
    ResultsModule,
    ReportCardsModule,
    FeesModule,
    InvoicesModule,
    PaymentsModule,
    NotificationsModule,
    AnnouncementsModule,
    MessagesModule,
    CacheModule,
    SettingsModule,
    AuditLogsModule,
    UploadsModule,
    SearchModule,
    ReportsModule,
    SmsModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
export class AppModule {}
