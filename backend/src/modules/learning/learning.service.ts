import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, CourseStatus } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';
import { CreateCourseDto, CreateModuleDto, CreateLessonDto, UpdateLessonProgressDto } from './dto';

@Injectable()
export class LearningService {
  constructor(private prisma: PrismaService) {}

  // ─── Courses ───

  async createCourse(tenantId: string, data: CreateCourseDto, userId: string) {
    return this.prisma.course.create({
      data: {
        tenant_id: tenantId,
        year_id: data.yearId,
        class_id: data.classId,
        stream_id: data.streamId,
        subject_id: data.subjectId,
        teacher_id: data.teacherId,
        title: data.title,
        description: data.description,
        syllabus: data.syllabus,
        settings: (data.settings || {}) as Prisma.InputJsonValue,
        created_by: userId,
      },
      include: {
        subject: true,
        teacher: { include: { profile: true } },
        class: true,
        stream: true,
      },
    });
  }

  async findAllCourses(tenantId: string, filters?: {
    classId?: string;
    teacherId?: string;
    subjectId?: string;
    status?: string;
    yearId?: string;
  }) {
    return this.prisma.course.findMany({
      where: {
        tenant_id: tenantId,
        ...(filters?.classId && { class_id: filters.classId }),
        ...(filters?.teacherId && { teacher_id: filters.teacherId }),
        ...(filters?.subjectId && { subject_id: filters.subjectId }),
        ...(filters?.status && { status: filters.status as CourseStatus }),
        ...(filters?.yearId && { year_id: filters.yearId }),
      },
      orderBy: { created_at: 'desc' },
      include: {
        subject: true,
        teacher: { include: { profile: true } },
        class: true,
        stream: true,
        _count: { select: { enrollments: true, modules: true } },
      },
    });
  }

  async findOneCourse(id: string, tenantId: string) {
    const course = await this.prisma.course.findFirst({
      where: { id, tenant_id: tenantId },
      include: {
        subject: true,
        teacher: { include: { profile: true } },
        class: true,
        stream: true,
        modules: {
          where: { deleted_at: null },
          orderBy: { position: 'asc' },
          include: {
            lessons: {
              where: { deleted_at: null },
              orderBy: { position: 'asc' },
            },
          },
        },
        enrollments: {
          where: { status: 'enrolled', deleted_at: null },
          include: {
            student: { include: { profile: true } },
          },
        },
      },
    });

    if (!course) throw new NotFoundException('Course not found');
    return course;
  }

  async publishCourse(id: string, _tenantId: string) {
    return this.prisma.course.update({
      where: { id },
      data: { status: 'published' },
    });
  }

  async archiveCourse(id: string, _tenantId: string) {
    return this.prisma.course.update({
      where: { id },
      data: { status: 'archived' },
    });
  }

  // ─── Enrollments ───

  async enrollStudents(tenantId: string, courseId: string, studentIds: string[], enrolledBy: string) {
    const existing = await this.prisma.enrollment.findMany({
      where: {
        tenant_id: tenantId,
        course_id: courseId,
        student_id: { in: studentIds },
      },
      select: { student_id: true },
    });

    const existingIds = new Set(existing.map((e) => e.student_id));
    const newStudentIds = studentIds.filter((id) => !existingIds.has(id));

    if (newStudentIds.length > 0) {
      await this.prisma.enrollment.createMany({
        data: newStudentIds.map((studentId) => ({
          tenant_id: tenantId,
          course_id: courseId,
          student_id: studentId,
          status: 'enrolled' as const,
          enrolled_by: enrolledBy,
        })),
        skipDuplicates: true,
      });
    }

    // Restore soft-deleted enrollments
    await this.prisma.enrollment.updateMany({
      where: {
        tenant_id: tenantId,
        course_id: courseId,
        student_id: { in: studentIds },
        deleted_at: { not: null },
      },
      data: {
        status: 'enrolled',
        deleted_at: null,
        enrolled_at: new Date(),
      },
    });

    return { enrolled: newStudentIds.length };
  }

  // ─── Modules ───

  async createModule(tenantId: string, data: CreateModuleDto, userId: string) {
    return this.prisma.module.create({
      data: {
        tenant_id: tenantId,
        course_id: data.courseId,
        title: data.title,
        description: data.description,
        position: data.position || 0,
        prerequisites: data.prerequisites || [],
        created_by: userId,
      },
    });
  }

  async findModulesByCourse(courseId: string, tenantId: string) {
    return this.prisma.module.findMany({
      where: { course_id: courseId, tenant_id: tenantId },
      orderBy: { position: 'asc' },
      include: {
        lessons: {
          where: { deleted_at: null },
          orderBy: { position: 'asc' },
        },
      },
    });
  }

  async publishModule(id: string, _tenantId: string) {
    return this.prisma.module.update({
      where: { id },
      data: { is_published: true },
    });
  }

  // ─── Lessons ───

  async createLesson(tenantId: string, data: CreateLessonDto, userId: string) {
    return this.prisma.lesson.create({
      data: {
        tenant_id: tenantId,
        module_id: data.moduleId,
        title: data.title,
        description: data.description,
        content_type: data.contentType || 'text',
        content: data.content,
        content_url: data.contentUrl,
        external_url: data.externalUrl,
        duration_min: data.durationMin,
        position: data.position || 0,
        allow_comments: data.allowComments ?? true,
        created_by: userId,
      },
    });
  }

  async publishLesson(id: string, _tenantId: string) {
    return this.prisma.lesson.update({
      where: { id },
      data: { is_published: true },
    });
  }

  // ─── Lesson Progress ───

  async updateLessonProgress(
    tenantId: string,
    lessonId: string,
    studentId: string,
    data: UpdateLessonProgressDto,
  ) {
    return this.prisma.lessonProgress.upsert({
      where: {
        lesson_id_student_id: {
          lesson_id: lessonId,
          student_id: studentId,
        },
      },
      create: {
        tenant_id: tenantId,
        lesson_id: lessonId,
        student_id: studentId,
        status: (data.status as any) || 'in_progress',
        progress_pct: data.progressPct || 0,
        time_spent_sec: data.timeSpentSec || 0,
      },
      update: {
        status: (data.status as any) || undefined,
        progress_pct: data.progressPct,
        time_spent_sec: { increment: data.timeSpentSec || 0 },
        last_accessed_at: new Date(),
        ...(data.status === 'completed' && { completed_at: new Date() }),
      },
    });
  }
}
