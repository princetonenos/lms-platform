
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CreateSessionDto, SessionFiltersDto, StudentAttendanceFiltersDto } from './dto';

@Injectable()
export class AttendanceService {
  constructor(private prisma: PrismaService) {}

  // ─── Attendance Sessions ───

  async createSession(tenantId: string, data: CreateSessionDto, userId: string) {
    return this.prisma.attendanceSession.create({
      data: {
        tenant_id: tenantId,
        class_id: data.classId,
        stream_id: data.streamId,
        subject_id: data.subjectId,
        teacher_id: data.teacherId,
        date: new Date(data.date),
        session_type: data.sessionType || 'daily',
        start_time: data.startTime,
        end_time: data.endTime,
        created_by: userId,
      },
      include: {
        class: true,
        stream: true,
        subject: true,
        teacher: { include: { profile: true } },
      },
    });
  }

  async findAllSessions(tenantId: string, filters?: SessionFiltersDto) {
    return this.prisma.attendanceSession.findMany({
      where: {
        tenant_id: tenantId,
        ...(filters?.classId && { class_id: filters.classId }),
        ...(filters?.teacherId && { teacher_id: filters.teacherId }),
        ...(filters?.dateFrom && { date: { gte: new Date(filters.dateFrom) } }),
        ...(filters?.dateTo && { date: { lte: new Date(filters.dateTo) } }),
      },
      orderBy: { date: 'desc' },
      include: {
        class: true,
        stream: true,
        subject: true,
        teacher: { include: { profile: true } },
        _count: { select: { records: true } },
      },
    });
  }

  async findOneSession(id: string, tenantId: string) {
    const session = await this.prisma.attendanceSession.findFirst({
      where: { id, tenant_id: tenantId },
      include: {
        class: true,
        stream: true,
        subject: true,
        teacher: { include: { profile: true } },
        records: {
          where: { deleted_at: null },
          include: {
            student: { include: { profile: true } },
          },
          orderBy: { created_at: 'asc' },
        },
      },
    });
    if (!session) throw new NotFoundException('Attendance session not found');
    return session;
  }

  async closeSession(id: string, tenantId: string) {
    const existing = await this.prisma.attendanceSession.findFirst({
      where: { id, tenant_id: tenantId },
    });
    if (!existing) throw new NotFoundException('Attendance session not found');
    return this.prisma.attendanceSession.update({
      where: { id },
      data: { status: 'closed', closed_at: new Date() },
    });
  }

  // ─── Attendance Records ───

  async markAttendance(tenantId: string, sessionId: string, records: Array<{
    studentId: string;
    status: string;
    remarks?: string;
  }>, markedBy: string) {
    const session = await this.prisma.attendanceSession.findFirst({
      where: { id: sessionId, tenant_id: tenantId },
    });
    if (!session) throw new NotFoundException('Session not found');

    return this.prisma.$transaction(
      records.map((r) =>
        this.prisma.attendanceRecord.upsert({
          where: {
            session_id_student_id: {
              session_id: sessionId,
              student_id: r.studentId,
            },
          },
          create: {
            tenant_id: tenantId,
            session_id: sessionId,
            student_id: r.studentId,
            status: r.status,
            remarks: r.remarks,
            marked_by: markedBy,
          },
          update: {
            status: r.status,
            remarks: r.remarks,
            marked_by: markedBy,
            marked_at: new Date(),
          },
        }),
      ),
    );
  }

  // ─── Student Attendance Summary ───

  async getStudentAttendance(tenantId: string, studentId: string, filters?: StudentAttendanceFiltersDto) {
    const where = {
      tenant_id: tenantId,
      student_id: studentId,
      ...(filters?.dateFrom && { session: { date: { gte: new Date(filters.dateFrom) } } }),
      ...(filters?.dateTo && { session: { date: { lte: new Date(filters.dateTo) } } }),
    };

    const [records, summary] = await Promise.all([
      this.prisma.attendanceRecord.findMany({
        where,
        include: {
          session: {
            include: {
              subject: true,
              class: true,
            },
          },
        },
        orderBy: { created_at: 'desc' },
      }),
      this.prisma.attendanceRecord.groupBy({
        by: ['status'],
        where: { tenant_id: tenantId, student_id: studentId },
        _count: { status: true },
      }),
    ]);

    const stats = summary.reduce((acc, s) => {
      acc[s.status] = s._count.status;
      return acc;
    }, {} as Record<string, number>);

    const total = (Object.values(stats) as number[]).reduce((a, b) => a + b, 0);

    return {
      records,
      summary: {
        ...stats,
        total,
        presentPct: total > 0 ? ((stats['present'] || 0) / total) * 100 : 0,
      },
    };
  }

  async getClassAttendanceSummary(tenantId: string, classId: string, date: Date) {
    const students = await this.prisma.student.findMany({
      where: {
        tenant_id: tenantId,
        class_id: classId,
        enrollment_status: 'active',
        deleted_at: null,
      },
      include: {
        user: { include: { profile: true } },
      },
      orderBy: { admission_number: 'asc' },
    });

    const studentIds = students.map((s) => s.id);

    const records = await this.prisma.attendanceRecord.findMany({
      where: {
        tenant_id: tenantId,
        student_id: { in: studentIds },
        session: { date },
      },
      include: { session: true },
    });

    const recordMap = new Map(records.map((r) => [`${r.student_id}-${r.session_id}`, r]));

    const sessions = await this.prisma.attendanceSession.findMany({
      where: {
        tenant_id: tenantId,
        class_id: classId,
        date,
      },
      include: { subject: true },
    });

    return {
      date,
      students,
      sessions,
      records,
      recordMap,
    };
  }
}
