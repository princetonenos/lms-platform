import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';

import { appConfig, databaseConfig, jwtConfig, redisConfig, emailConfig, storageConfig } from './config';
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { InstitutionsModule } from './modules/institutions/institutions.module';
import { AcademicModule } from './modules/academic/academic.module';
import { LearningModule } from './modules/learning/learning.module';
import { AssessmentModule } from './modules/assessment/assessment.module';
import { AttendanceModule } from './modules/attendance/attendance.module';
import { CommunicationModule } from './modules/communication/communication.module';
import { FinanceModule } from './modules/finance/finance.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { AnalyticsModule } from './modules/analytics/analytics.module';
import { RealtimeModule } from './modules/realtime/realtime.module';
import { HealthModule } from './modules/health/health.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig, databaseConfig, jwtConfig, redisConfig, emailConfig, storageConfig],
      envFilePath: ['.env.local', '.env'],
    }),
    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        throttlers: [
          {
            ttl: config.get<number>('app.throttleTtl', 60) * 1000,
            limit: config.get<number>('app.throttleLimit', 300),
          },
        ],
      }),
    }),
    DatabaseModule,
    AuthModule,
    UsersModule,
    InstitutionsModule,
    AcademicModule,
    LearningModule,
    AssessmentModule,
    AttendanceModule,
    CommunicationModule,
    FinanceModule,
    NotificationsModule,
    AnalyticsModule,
    RealtimeModule,
    HealthModule,
  ],
})
export class AppModule {}
