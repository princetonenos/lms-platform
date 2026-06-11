import {
  Controller, Get, Post, Patch, Body, Param, Query, UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AttendanceService } from './attendance.service';
import { CreateSessionDto, SessionFiltersDto, StudentAttendanceFiltersDto } from './dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { TenantGuard } from '../../common/guards/tenant.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { TenantId } from '../../common/decorators/tenant.decorator';

@ApiTags('Attendance')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, TenantGuard)
@Controller('attendance')
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Post('sessions')
  @Roles('institution_admin', 'teacher')
  @RequirePermissions('attendance_session:create:own')
  createSession(
    @TenantId() tenantId: string,
    @Body() dto: CreateSessionDto,
    @CurrentUser('sub') userId: string,
  ) {
    return this.attendanceService.createSession(tenantId, dto, userId);
  }

  @Get('sessions')
  findAllSessions(
    @TenantId() tenantId: string,
    @Query() query: SessionFiltersDto,
  ) {
    return this.attendanceService.findAllSessions(tenantId, query);
  }

  @Get('sessions/:id')
  findOneSession(
    @Param('id') id: string,
    @TenantId() tenantId: string,
  ) {
    return this.attendanceService.findOneSession(id, tenantId);
  }

  @Patch('sessions/:id/close')
  @Roles('institution_admin', 'teacher')
  @RequirePermissions('attendance_session:update:own')
  closeSession(
    @Param('id') id: string,
    @TenantId() tenantId: string,
  ) {
    return this.attendanceService.closeSession(id, tenantId);
  }

  @Post('sessions/:id/records')
  @Roles('institution_admin', 'teacher')
  @RequirePermissions('attendance_record:create:own')
  markAttendance(
    @Param('id') sessionId: string,
    @TenantId() tenantId: string,
    @CurrentUser('sub') userId: string,
    @Body() dto: { records: Array<{ studentId: string; status: string; remarks?: string }> },
  ) {
    return this.attendanceService.markAttendance(tenantId, sessionId, dto.records, userId);
  }

  @Get('students/:id')
  @Roles('student', 'parent', 'teacher', 'institution_admin')
  @RequirePermissions('attendance:read:own')
  getStudentAttendance(
    @Param('id') studentId: string,
    @TenantId() tenantId: string,
    @Query() query: StudentAttendanceFiltersDto,
  ) {
    return this.attendanceService.getStudentAttendance(tenantId, studentId, query);
  }

  @Get('class/:id/summary')
  @Roles('teacher', 'institution_admin')
  @RequirePermissions('attendance:read:class')
  getClassAttendanceSummary(
    @Param('id') classId: string,
    @TenantId() tenantId: string,
    @Query('date') dateStr: string,
  ) {
    const date = dateStr ? new Date(dateStr) : new Date();
    return this.attendanceService.getClassAttendanceSummary(tenantId, classId, date);
  }
}
