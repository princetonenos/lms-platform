import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AcademicService } from './academic.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { TenantId } from '../../common/decorators/tenant.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import {
  CreateAcademicYearDto,
  CreateTermDto,
  CreateClassDto,
  CreateStreamDto,
  CreateSubjectDto,
} from './dto';

@ApiTags('Academic')
@Controller('academic')
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
@ApiBearerAuth()
export class AcademicController {
  constructor(private academicService: AcademicService) {}

  // ─── Academic Years ───

  @Post('years')
  @Roles('institution_admin', 'super_admin')
  @RequirePermissions('class:create')
  @ApiOperation({ summary: 'Create academic year' })
  async createYear(
    @Body() dto: CreateAcademicYearDto,
    @TenantId() tenantId: string,
    @CurrentUser('userId') userId: string,
  ) {
    return this.academicService.createYear(tenantId, dto, userId);
  }

  @Get('years')
  @Roles('institution_admin', 'super_admin', 'teacher', 'student', 'parent')
  @ApiOperation({ summary: 'List academic years' })
  async findAllYears(@TenantId() tenantId: string) {
    return this.academicService.findAllYears(tenantId);
  }

  @Get('years/:id')
  @Roles('institution_admin', 'super_admin', 'teacher', 'student', 'parent')
  @ApiOperation({ summary: 'Get academic year by ID' })
  async findOneYear(@Param('id') id: string, @TenantId() tenantId: string) {
    return this.academicService.findOneYear(id, tenantId);
  }

  @Patch('years/:id')
  @Roles('institution_admin', 'super_admin')
  @RequirePermissions('class:update')
  @ApiOperation({ summary: 'Update academic year' })
  async updateYear(
    @Param('id') id: string,
    @Body() dto: Partial<CreateAcademicYearDto>,
    @TenantId() tenantId: string,
  ) {
    return this.academicService.updateYear(id, tenantId, dto);
  }

  @Delete('years/:id')
  @Roles('institution_admin', 'super_admin')
  @RequirePermissions('class:delete')
  @ApiOperation({ summary: 'Delete academic year' })
  async removeYear(@Param('id') id: string, @TenantId() tenantId: string) {
    return this.academicService.removeYear(id, tenantId);
  }

  // ─── Terms ───

  @Post('terms')
  @Roles('institution_admin', 'super_admin')
  @RequirePermissions('class:create')
  @ApiOperation({ summary: 'Create term' })
  async createTerm(
    @Body() dto: CreateTermDto,
    @TenantId() tenantId: string,
    @CurrentUser('userId') userId: string,
  ) {
    return this.academicService.createTerm(tenantId, dto, userId);
  }

  @Get('years/:yearId/terms')
  @Roles('institution_admin', 'super_admin', 'teacher', 'student', 'parent')
  @ApiOperation({ summary: 'List terms by year' })
  async findTermsByYear(@Param('yearId') yearId: string, @TenantId() tenantId: string) {
    return this.academicService.findTermsByYear(yearId, tenantId);
  }

  // ─── Classes ───

  @Post('classes')
  @Roles('institution_admin', 'super_admin')
  @RequirePermissions('class:create')
  @ApiOperation({ summary: 'Create class' })
  async createClass(
    @Body() dto: CreateClassDto,
    @TenantId() tenantId: string,
    @CurrentUser('userId') userId: string,
  ) {
    return this.academicService.createClass(tenantId, dto, userId);
  }

  @Get('classes')
  @Roles('institution_admin', 'super_admin', 'teacher', 'student', 'parent')
  @ApiOperation({ summary: 'List classes' })
  async findAllClasses(
    @TenantId() tenantId: string,
    @Query('yearId') yearId?: string,
  ) {
    return this.academicService.findAllClasses(tenantId, yearId);
  }

  @Get('classes/:id')
  @Roles('institution_admin', 'super_admin', 'teacher', 'student', 'parent')
  @ApiOperation({ summary: 'Get class by ID' })
  async findOneClass(@Param('id') id: string, @TenantId() tenantId: string) {
    return this.academicService.findOneClass(id, tenantId);
  }

  // ─── Streams ───

  @Post('streams')
  @Roles('institution_admin', 'super_admin')
  @RequirePermissions('class:create')
  @ApiOperation({ summary: 'Create stream' })
  async createStream(
    @Body() dto: CreateStreamDto,
    @TenantId() tenantId: string,
  ) {
    return this.academicService.createStream(tenantId, dto);
  }

  @Get('classes/:classId/streams')
  @Roles('institution_admin', 'super_admin', 'teacher', 'student', 'parent')
  @ApiOperation({ summary: 'List streams by class' })
  async findStreamsByClass(@Param('classId') classId: string, @TenantId() tenantId: string) {
    return this.academicService.findStreamsByClass(classId, tenantId);
  }

  // ─── Subjects ───

  @Post('subjects')
  @Roles('institution_admin', 'super_admin')
  @RequirePermissions('class:create')
  @ApiOperation({ summary: 'Create subject' })
  async createSubject(
    @Body() dto: CreateSubjectDto,
    @TenantId() tenantId: string,
    @CurrentUser('userId') userId: string,
  ) {
    return this.academicService.createSubject(tenantId, dto, userId);
  }

  @Get('subjects')
  @Roles('institution_admin', 'super_admin', 'teacher', 'student', 'parent')
  @ApiOperation({ summary: 'List subjects' })
  async findAllSubjects(
    @TenantId() tenantId: string,
    @Query('category') category?: string,
  ) {
    return this.academicService.findAllSubjects(tenantId, category);
  }

  @Get('subjects/:id')
  @Roles('institution_admin', 'super_admin', 'teacher', 'student', 'parent')
  @ApiOperation({ summary: 'Get subject by ID' })
  async findOneSubject(@Param('id') id: string, @TenantId() tenantId: string) {
    return this.academicService.findOneSubject(id, tenantId);
  }

  // ─── Class Subjects ───

  @Post('class-subjects')
  @Roles('institution_admin', 'super_admin')
  @RequirePermissions('class:create')
  @ApiOperation({ summary: 'Assign subject to class' })
  async assignSubject(
    @Body() data: { classId: string; streamId?: string; subjectId: string; teacherId?: string; isOptional?: boolean },
    @TenantId() tenantId: string,
    @CurrentUser('userId') userId: string,
  ) {
    return this.academicService.assignSubjectToClass(tenantId, data, userId);
  }

  @Delete('class-subjects/:id')
  @Roles('institution_admin', 'super_admin')
  @RequirePermissions('class:delete')
  @ApiOperation({ summary: 'Remove subject from class' })
  async removeClassSubject(@Param('id') id: string, @TenantId() tenantId: string) {
    return this.academicService.removeClassSubject(id, tenantId);
  }

  // ─── Timetable ───

  @Post('timetable')
  @Roles('institution_admin', 'super_admin')
  @RequirePermissions('class:create')
  @ApiOperation({ summary: 'Create timetable entry' })
  async createTimetableEntry(
    @Body() data: {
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
    @TenantId() tenantId: string,
    @CurrentUser('userId') userId: string,
  ) {
    return this.academicService.createTimetableEntry(tenantId, data, userId);
  }

  @Get('timetable')
  @Roles('institution_admin', 'super_admin', 'teacher', 'student', 'parent')
  @ApiOperation({ summary: 'Get timetable' })
  async getTimetable(
    @TenantId() tenantId: string,
    @Query('classId') classId?: string,
    @Query('teacherId') teacherId?: string,
    @Query('yearId') yearId?: string,
  ) {
    return this.academicService.getTimetable(tenantId, { classId, teacherId, yearId });
  }

  @Delete('timetable/:id')
  @Roles('institution_admin', 'super_admin')
  @RequirePermissions('class:delete')
  @ApiOperation({ summary: 'Delete timetable entry' })
  async removeTimetableEntry(@Param('id') id: string, @TenantId() tenantId: string) {
    return this.academicService.removeTimetableEntry(id, tenantId);
  }
}
