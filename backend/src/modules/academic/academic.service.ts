import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CreateAcademicYearDto } from './dto/create-academic-year.dto';
import { CreateTermDto } from './dto/create-term.dto';
import { CreateClassDto } from './dto/create-class.dto';
import { CreateStreamDto } from './dto/create-stream.dto';
import { CreateSubjectDto } from './dto/create-subject.dto';

@Injectable()
export class AcademicService {
  constructor(private prisma: PrismaService) {}

  // ─── Academic Years ───

  async createYear(tenantId: string, dto: CreateAcademicYearDto, userId: string) {
    // If setting as current, unset other current years
    if (dto.isCurrent) {
      await this.prisma.academicYear.updateMany({
        where: { tenant_id: tenantId, is_current: true },
        data: { is_current: false },
      });
    }

    return this.prisma.academicYear.create({
      data: {
        tenant_id: tenantId,
        name: dto.name,
        start_date: new Date(dto.startDate),
        end_date: new Date(dto.endDate),
        is_current: dto.isCurrent || false,
        created_by: userId,
      },
    });
  }

  async findAllYears(tenantId: string) {
    return this.prisma.academicYear.findMany({
      where: { tenant_id: tenantId },
      orderBy: { start_date: 'desc' },
      include: {
        _count: { select: { classes: true, terms: true } },
      },
    });
  }

  async findOneYear(id: string, tenantId: string) {
    const year = await this.prisma.academicYear.findFirst({
      where: { id, tenant_id: tenantId },
      include: {
        terms: true,
        classes: { include: { streams: true } },
      },
    });
    if (!year) throw new NotFoundException('Academic year not found');
    return year;
  }

  async updateYear(id: string, tenantId: string, dto: Partial<CreateAcademicYearDto>) {
    if (dto.isCurrent) {
      await this.prisma.academicYear.updateMany({
        where: { tenant_id: tenantId, is_current: true },
        data: { is_current: false },
      });
    }

    return this.prisma.academicYear.update({
      where: { id },
      data: {
        name: dto.name,
        start_date: dto.startDate ? new Date(dto.startDate) : undefined,
        end_date: dto.endDate ? new Date(dto.endDate) : undefined,
        is_current: dto.isCurrent,
      },
    });
  }

  async removeYear(id: string, tenantId: string) {
    // Check if year has classes/terms
    const year = await this.prisma.academicYear.findFirst({
      where: { id, tenant_id: tenantId },
      include: { _count: { select: { classes: true, terms: true } } },
    });

    if (!year) throw new NotFoundException('Academic year not found');
    if (year._count.classes > 0 || year._count.terms > 0) {
      throw new ConflictException('Cannot delete academic year with classes or terms');
    }

    return this.prisma.academicYear.update({
      where: { id },
      data: { deleted_at: new Date() },
    });
  }

  // ─── Terms ───

  async createTerm(tenantId: string, dto: CreateTermDto, userId: string) {
    if (dto.isCurrent) {
      await this.prisma.term.updateMany({
        where: { year_id: dto.yearId, is_current: true },
        data: { is_current: false },
      });
    }

    return this.prisma.term.create({
      data: {
        tenant_id: tenantId,
        year_id: dto.yearId,
        name: dto.name,
        type: dto.type as any,
        start_date: new Date(dto.startDate),
        end_date: new Date(dto.endDate),
        is_current: dto.isCurrent || false,
        weight: dto.weight ? parseFloat(dto.weight) : 1.0,
        created_by: userId,
      },
    });
  }

  async findTermsByYear(yearId: string, tenantId: string) {
    return this.prisma.term.findMany({
      where: { year_id: yearId, tenant_id: tenantId },
      orderBy: { start_date: 'asc' },
    });
  }

  // ─── Classes ───

  async createClass(tenantId: string, dto: CreateClassDto, userId: string) {
    return this.prisma.class.create({
      data: {
        tenant_id: tenantId,
        year_id: dto.yearId,
        name: dto.name,
        level: dto.level,
        capacity: dto.capacity,
        room: dto.room,
        created_by: userId,
      },
    });
  }

  async findAllClasses(tenantId: string, yearId?: string) {
    return this.prisma.class.findMany({
      where: {
        tenant_id: tenantId,
        ...(yearId && { year_id: yearId }),
      },
      orderBy: [{ level: 'asc' }, { name: 'asc' }],
      include: {
        streams: true,
        year: true,
      },
    });
  }

  async findOneClass(id: string, tenantId: string) {
    const cls = await this.prisma.class.findFirst({
      where: { id, tenant_id: tenantId },
      include: {
        streams: true,
        year: true,
        classSubjects: { include: { subject: true, teacher: { include: { profile: true } } } },
      },
    });
    if (!cls) throw new NotFoundException('Class not found');
    return cls;
  }

  // ─── Streams ───

  async createStream(tenantId: string, dto: CreateStreamDto) {
    return this.prisma.stream.create({
      data: {
        tenant_id: tenantId,
        class_id: dto.classId,
        name: dto.name,
        capacity: dto.capacity,
      },
    });
  }

  async findStreamsByClass(classId: string, tenantId: string) {
    return this.prisma.stream.findMany({
      where: { class_id: classId, tenant_id: tenantId },
      orderBy: { name: 'asc' },
    });
  }

  // ─── Subjects ───

  async createSubject(tenantId: string, dto: CreateSubjectDto, userId: string) {
    return this.prisma.subject.create({
      data: {
        tenant_id: tenantId,
        name: dto.name,
        code: dto.code,
        category: dto.category,
        description: dto.description,
        color: dto.color,
        icon: dto.icon,
        created_by: userId,
      },
    });
  }

  async findAllSubjects(tenantId: string, category?: string) {
    return this.prisma.subject.findMany({
      where: {
        tenant_id: tenantId,
        ...(category && { category }),
      },
      orderBy: { name: 'asc' },
    });
  }

  async findOneSubject(id: string, tenantId: string) {
    const subject = await this.prisma.subject.findFirst({
      where: { id, tenant_id: tenantId },
    });
    if (!subject) throw new NotFoundException('Subject not found');
    return subject;
  }

  // ─── Class Subjects ───

  async assignSubjectToClass(
    tenantId: string,
    data: { classId: string; streamId?: string; subjectId: string; teacherId?: string; isOptional?: boolean },
    userId: string,
  ) {
    return this.prisma.classSubject.create({
      data: {
        tenant_id: tenantId,
        class_id: data.classId,
        stream_id: data.streamId,
        subject_id: data.subjectId,
        teacher_id: data.teacherId,
        is_optional: data.isOptional || false,
        created_by: userId,
      },
      include: {
        subject: true,
        teacher: { include: { profile: true } },
      },
    });
  }

  async removeClassSubject(id: string, _tenantId: string) {
    return this.prisma.classSubject.update({
      where: { id },
      data: { deleted_at: new Date() },
    });
  }

  // ─── Timetable ───

  async createTimetableEntry(
    tenantId: string,
    data: {
      yearId: string;
      termId?: string;
      classId: string;
      streamId?: string;
      subjectId: string;
      teacherId?: string;
      dayOfWeek: number;
      startTime: string;
      endTime: string;
      room?: string;
      isRecurring?: boolean;
      specificDate?: string;
    },
    userId: string,
  ) {
    // Check for conflicts
    const conflicts = await this.prisma.timetable.findMany({
      where: {
        tenant_id: tenantId,
        class_id: data.classId,
        day_of_week: data.dayOfWeek,
        OR: [
          {
            start_time: { lte: data.startTime },
            end_time: { gt: data.startTime },
          },
          {
            start_time: { lt: data.endTime },
            end_time: { gte: data.endTime },
          },
        ],
        deleted_at: null,
      },
    });

    if (conflicts.length > 0) {
      throw new ConflictException('Timetable conflict detected for this class and time slot');
    }

    // Check teacher conflict
    if (data.teacherId) {
      const teacherConflicts = await this.prisma.timetable.findMany({
        where: {
          tenant_id: tenantId,
          teacher_id: data.teacherId,
          day_of_week: data.dayOfWeek,
          OR: [
            {
              start_time: { lte: data.startTime },
              end_time: { gt: data.startTime },
            },
            {
              start_time: { lt: data.endTime },
              end_time: { gte: data.endTime },
            },
          ],
          deleted_at: null,
        },
      });

      if (teacherConflicts.length > 0) {
        throw new ConflictException('Teacher is already assigned at this time');
      }
    }

    return this.prisma.timetable.create({
      data: {
        tenant_id: tenantId,
        year_id: data.yearId,
        term_id: data.termId,
        class_id: data.classId,
        stream_id: data.streamId,
        subject_id: data.subjectId,
        teacher_id: data.teacherId,
        day_of_week: data.dayOfWeek,
        start_time: data.startTime,
        end_time: data.endTime,
        room: data.room,
        is_recurring: data.isRecurring ?? true,
        specific_date: data.specificDate ? new Date(data.specificDate) : null,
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

  async getTimetable(
    tenantId: string,
    filters: { classId?: string; teacherId?: string; yearId?: string },
  ) {
    return this.prisma.timetable.findMany({
      where: {
        tenant_id: tenantId,
        ...(filters.classId && { class_id: filters.classId }),
        ...(filters.teacherId && { teacher_id: filters.teacherId }),
        ...(filters.yearId && { year_id: filters.yearId }),
        deleted_at: null,
      },
      orderBy: [{ day_of_week: 'asc' }, { start_time: 'asc' }],
      include: {
        subject: true,
        teacher: { include: { profile: true } },
        class: true,
        stream: true,
      },
    });
  }

  async removeTimetableEntry(id: string, _tenantId: string) {
    return this.prisma.timetable.update({
      where: { id },
      data: { deleted_at: new Date() },
    });
  }
}
