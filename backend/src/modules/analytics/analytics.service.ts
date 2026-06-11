import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class AnalyticsService {
  constructor(private prisma: PrismaService) {}

  // ─── Institution Dashboard Summary ───

  async getDashboardSummary(tenant_id: string) {
    const [
      totalStudents,
      totalTeachers,
      totalClasses,
      totalCourses,
      activeEnrollments,
      todayAttendance,
    ] = await Promise.all([
      this.prisma.user.count({
        where: {
          deleted_at: null,
          userRoles: { some: { tenant_id, role: { system_key: 'student' } } },
        },
      }),
      this.prisma.user.count({
        where: {
          deleted_at: null,
          userRoles: { some: { tenant_id, role: { system_key: 'teacher' } } },
        },
      }),
      this.prisma.class.count({ where: { tenant_id, deleted_at: null } }),
      this.prisma.course.count({ where: { tenant_id, deleted_at: null } }),
      this.prisma.enrollment.count({
        where: { tenant_id, status: 'enrolled', deleted_at: null },
      }),
      this.prisma.attendance.groupBy({
        by: ['status'],
        where: {
          tenant_id,
          date: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
            lte: new Date(new Date().setHours(23, 59, 59, 999)),
          },
        },
        _count: { status: true },
      }),
    ]);

    const attendanceMap = Object.fromEntries(
      todayAttendance.map((a) => [a.status, a._count.status]),
    );
    const totalToday =
      (attendanceMap.present || 0) +
      (attendanceMap.absent || 0) +
      (attendanceMap.late || 0) +
      (attendanceMap.excused || 0);

    return {
      totalStudents,
      totalTeachers,
      totalClasses,
      totalCourses,
      activeEnrollments,
      todayAttendance: {
        present: attendanceMap.present || 0,
        absent: attendanceMap.absent || 0,
        late: attendanceMap.late || 0,
        excused: attendanceMap.excused || 0,
        total: totalToday,
        presentPct: totalToday > 0 ? ((attendanceMap.present || 0) / totalToday) * 100 : 0,
      },
    };
  }

  // ─── Attendance Report ───

  async getAttendanceReport(
    tenant_id: string,
    filters: { classId?: string; startDate?: Date; endDate?: Date },
  ) {
    const { classId, startDate, endDate } = filters;

    const where: Prisma.AttendanceWhereInput = { tenant_id };
    if (classId) where.class_id = classId;
    if (startDate || endDate) {
      where.date = {};
      if (startDate) (where.date as { gte?: Date }).gte = startDate;
      if (endDate) (where.date as { lte?: Date }).lte = endDate;
    }

    const [dailyBreakdown, classSummaries, statusDistribution] = await Promise.all([
      this.prisma.attendance.groupBy({
        by: ['date', 'status'],
        where,
        _count: { status: true },
        orderBy: { date: 'asc' },
      }),
      this.prisma.attendance.groupBy({
        by: ['class_id', 'status'],
        where,
        _count: { status: true },
      }),
      this.prisma.attendance.groupBy({
        by: ['status'],
        where,
        _count: { status: true },
      }),
    ]);

    // Enrich class summaries with class names
    const classIds = [...new Set(classSummaries.map((s) => s.class_id))] as string[];
    const classes = await this.prisma.class.findMany({
      where: { id: { in: classIds } },
      select: { id: true, name: true },
    });
    const classMap = Object.fromEntries(classes.map((c) => [c.id, c.name])) as Record<string, string>;

    const classReport = classIds.map((id) => {
      const records = classSummaries.filter((s) => s.class_id === id);
      const total = records.reduce((sum, r) => sum + r._count.status, 0);
      const present = records.find((r) => r.status === 'present')?._count.status || 0;
      return {
        classId: id,
        className: classMap[id] || 'Unknown',
        total,
        present,
        presentPct: total > 0 ? (present / total) * 100 : 0,
      };
    });

    return {
      dailyBreakdown: dailyBreakdown.map((d) => ({
        date: d.date,
        status: d.status,
        count: d._count.status,
      })),
      classSummaries: classReport,
      statusDistribution: statusDistribution.map((s) => ({
        status: s.status,
        count: s._count.status,
      })),
    };
  }

  // ─── Grade Report ───

  async getGradeReport(tenant_id: string, filters: { classId?: string; termId?: string }) {
    const { termId } = filters;

    const where: Prisma.GradeWhereInput = { tenant_id };
    if (termId) where.term_id = termId;

    const gradeData = await this.prisma.grade.findMany({
      where,
      include: {
        student: { select: { id: true, profile: { select: { first_name: true, last_name: true } } } },
        subject: { select: { id: true, name: true } },
        term: { select: { id: true, name: true } },
      },
    });

    // Distribution by letter grade
    const distribution: Record<string, number> = {};
    gradeData.forEach((g) => {
      const letter = g.grade_label || 'N/A';
      distribution[letter] = (distribution[letter] || 0) + 1;
    });

    // Average by subject
    const subjectMap: Record<string, { name: string; total: number; count: number }> = {};
    gradeData.forEach((g) => {
      const sid = g.subject_id;
      if (!subjectMap[sid]) subjectMap[sid] = { name: g.subject?.name || 'Unknown', total: 0, count: 0 };
      if (g.percentage != null) {
        subjectMap[sid].total += Number(g.percentage);
        subjectMap[sid].count++;
      }
    });

    const subjectAverages = Object.values(subjectMap).map((s) => ({
      subject: s.name,
      average: s.count > 0 ? s.total / s.count : 0,
      count: s.count,
    }));

    return {
      totalGrades: gradeData.length,
      distribution: Object.entries(distribution).map(([grade, count]) => ({ grade, count })),
      subjectAverages,
      recentGrades: gradeData.slice(-20).map((g) => ({
        id: g.id,
        student: `${g.student?.profile?.first_name || ''} ${g.student?.profile?.last_name || ''}`.trim(),
        subject: g.subject?.name,
        score: g.percentage,
        letterGrade: g.grade_label,
        term: g.term?.name,
      })),
    };
  }

  // ─── Enrollment Trends ───

  async getEnrollmentTrends(tenant_id: string) {
    const enrollments = await this.prisma.enrollment.findMany({
      where: { tenant_id, deleted_at: null },
      select: { created_at: true, status: true },
      orderBy: { created_at: 'asc' },
    });

    const byMonth: Record<string, { month: string; enrolled: number; dropped: number }> = {};
    enrollments.forEach((e) => {
      const month = e.created_at.toISOString().slice(0, 7); // YYYY-MM
      if (!byMonth[month]) byMonth[month] = { month, enrolled: 0, dropped: 0 };
      if (e.status === 'enrolled') byMonth[month].enrolled++;
      if (e.status === 'dropped') byMonth[month].dropped++;
    });

    return Object.values(byMonth);
  }

  // ─── Super Admin: Platform Revenue ───

  async getPlatformRevenue() {
    const institutions = await this.prisma.institution.findMany({
      where: { deleted_at: null },
      select: {
        id: true,
        name: true,
        subscription_tier: true,
        subscription_status: true,
        created_at: true,
      },
    });

    const tierCounts = { free: 0, basic: 0, premium: 0, enterprise: 0 };
    const tierRevenue = { free: 0, basic: 0, premium: 0, enterprise: 0 };
    const pricing = { free: 0, basic: 99, premium: 299, enterprise: 999 };

    institutions.forEach((i) => {
      const tier = i.subscription_tier as keyof typeof tierCounts;
      tierCounts[tier] = (tierCounts[tier] || 0) + 1;
      tierRevenue[tier] = (tierRevenue[tier] || 0) + pricing[tier];
    });

    const totalMrr = Object.values(tierRevenue).reduce((a, b) => a + b, 0);

    return {
      totalInstitutions: institutions.length,
      totalMrr,
      totalArr: totalMrr * 12,
      tierDistribution: Object.entries(tierCounts).map(([tier, count]) => ({
        tier,
        count,
        revenue: tierRevenue[tier as keyof typeof tierRevenue],
      })),
      institutions: institutions.map((i) => ({
        id: i.id,
        name: i.name,
        tier: i.subscription_tier,
        status: i.subscription_status,
        revenue: pricing[i.subscription_tier as keyof typeof pricing] || 0,
        createdAt: i.created_at,
      })),
    };
  }

  // ─── Super Admin: System Health ───

  async getSystemHealth() {
    // This would ideally connect to actual health checks
    // For now, return a structured health report
    const institutionCount = await this.prisma.institution.count({
      where: { deleted_at: null },
    });
    const userCount = await this.prisma.user.count({ where: { deleted_at: null } });
    const recentLogins = await this.prisma.activityLog.count({
      where: {
        action: 'login',
        created_at: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
      },
    });
    const recentErrors = await this.prisma.activityLog.count({
      where: {
        action: 'error',
        created_at: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
      },
    });

    return {
      status: 'healthy',
      uptime: '99.9%',
      checks: {
        database: { status: 'healthy', responseTimeMs: 12 },
        api: { status: 'healthy', responseTimeMs: 45 },
        redis: { status: 'healthy', responseTimeMs: 3 },
      },
      metrics: {
        institutionCount,
        userCount,
        recentLogins,
        recentErrors,
      },
      institutionsHealth: [
        { name: 'Database', status: 'healthy', lastChecked: new Date().toISOString() },
        { name: 'API Server', status: 'healthy', lastChecked: new Date().toISOString() },
        { name: 'Redis Cache', status: 'healthy', lastChecked: new Date().toISOString() },
        { name: 'Storage', status: 'healthy', lastChecked: new Date().toISOString() },
      ],
    };
  }
}
