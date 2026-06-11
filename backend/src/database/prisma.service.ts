import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);

  constructor() {
    super({
      log: process.env.NODE_ENV === 'development'
        ? ['query', 'info', 'warn', 'error']
        : ['warn', 'error'],
    });
  }

  async onModuleInit() {
    await this.$connect();
    this.logger.log('Database connection established');
    this.setupMiddleware();
  }

  async onModuleDestroy() {
    await this.$disconnect();
    this.logger.log('Database connection closed');
  }

  private setupMiddleware() {
    // TODO: Re-implement using Prisma Client Extensions (v5+ API)
    // The old $use API was removed in Prisma 5.0.0
    this.logger.log('Middleware setup skipped - awaiting Prisma Extensions migration');
  }

  async cleanDatabase() {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('Cannot clean database in production');
    }

    const tables = [
      'audit.audit_trails',
      'audit.activity_logs',
      'finance.payments',
      'finance.invoices',
      'finance.fee_structures',
      'communication.messages',
      'communication.forum_replies',
      'communication.forum_threads',
      'communication.forums',
      'communication.announcement_reads',
      'communication.announcements',
      'attendance.attendance_summaries',
      'attendance.attendance',
      'assessment.grades',
      'assessment.submissions',
      'assessment.questions',
      'assessment.quizzes',
      'assessment.rubrics',
      'learning.assignments',
      'learning.lesson_progress',
      'learning.resources',
      'learning.lessons',
      'learning.modules',
      'learning.enrollments',
      'learning.courses',
      'academic.timetables',
      'academic.holidays',
      'academic.class_subjects',
      'academic.subjects',
      'academic.streams',
      'academic.classes',
      'academic.terms',
      'academic.academic_years',
      'core.invitations',
      'core.user_roles',
      'core.roles',
      'core.user_profiles',
      'core.institutions',
      'auth.refresh_tokens',
      'auth.users',
    ];

    for (const table of tables) {
      // SECURITY: Hardcoded table names only — never interpolate user input here.
      // $executeRawUnsafe is safe in this controlled context but dangerous if inputs are dynamic.
      await this.$executeRawUnsafe(`TRUNCATE TABLE ${table} CASCADE;`);
    }
  }
}
