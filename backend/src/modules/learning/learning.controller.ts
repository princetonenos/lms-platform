import {
  Controller, Get, Post, Patch, Body, Param, Query, UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { LearningService } from './learning.service';
import { CreateCourseDto, FindAllCoursesQueryDto, CreateModuleDto, CreateLessonDto, UpdateLessonProgressDto } from './dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { TenantGuard } from '../../common/guards/tenant.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { TenantId } from '../../common/decorators/tenant.decorator';

@ApiTags('Learning')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, TenantGuard)
@Controller('learning')
export class LearningController {
  constructor(private readonly learningService: LearningService) {}

  @Post('courses')
  @Roles('institution_admin', 'teacher')
  @RequirePermissions('course:create:own')
  createCourse(
    @TenantId() tenantId: string,
    @Body() dto: CreateCourseDto,
    @CurrentUser('sub') userId: string,
  ) {
    return this.learningService.createCourse(tenantId, dto, userId);
  }

  @Get('courses')
  findAllCourses(
    @TenantId() tenantId: string,
    @Query() query: FindAllCoursesQueryDto,
  ) {
    return this.learningService.findAllCourses(tenantId, query);
  }

  @Get('courses/:id')
  findOneCourse(
    @Param('id') id: string,
    @TenantId() tenantId: string,
  ) {
    return this.learningService.findOneCourse(id, tenantId);
  }

  @Patch('courses/:id/publish')
  @Roles('institution_admin', 'teacher')
  @RequirePermissions('course:update:own')
  publishCourse(
    @Param('id') id: string,
    @TenantId() tenantId: string,
  ) {
    return this.learningService.publishCourse(id, tenantId);
  }

  @Patch('courses/:id/archive')
  @Roles('institution_admin', 'teacher')
  @RequirePermissions('course:update:own')
  archiveCourse(
    @Param('id') id: string,
    @TenantId() tenantId: string,
  ) {
    return this.learningService.archiveCourse(id, tenantId);
  }

  @Post('courses/:id/enroll')
  @Roles('institution_admin', 'teacher')
  @RequirePermissions('enrollment:create:own')
  enrollStudents(
    @Param('id') courseId: string,
    @TenantId() tenantId: string,
    @Body() dto: { studentIds: string[] },
    @CurrentUser('sub') userId: string,
  ) {
    return this.learningService.enrollStudents(tenantId, courseId, dto.studentIds, userId);
  }

  @Post('modules')
  @Roles('institution_admin', 'teacher')
  @RequirePermissions('module:create:own')
  createModule(
    @TenantId() tenantId: string,
    @Body() dto: CreateModuleDto,
    @CurrentUser('sub') userId: string,
  ) {
    return this.learningService.createModule(tenantId, dto, userId);
  }

  @Get('courses/:id/modules')
  findModulesByCourse(
    @Param('id') courseId: string,
    @TenantId() tenantId: string,
  ) {
    return this.learningService.findModulesByCourse(courseId, tenantId);
  }

  @Post('lessons')
  @Roles('institution_admin', 'teacher')
  @RequirePermissions('lesson:create:own')
  createLesson(
    @TenantId() tenantId: string,
    @Body() dto: CreateLessonDto,
    @CurrentUser('sub') userId: string,
  ) {
    return this.learningService.createLesson(tenantId, dto, userId);
  }

  @Patch('lessons/:id/publish')
  @Roles('institution_admin', 'teacher')
  @RequirePermissions('lesson:update:own')
  publishLesson(
    @Param('id') id: string,
    @TenantId() tenantId: string,
  ) {
    return this.learningService.publishLesson(id, tenantId);
  }

  @Post('lessons/:id/progress')
  @Roles('student')
  @RequirePermissions('progress:update:own')
  updateLessonProgress(
    @Param('id') lessonId: string,
    @TenantId() tenantId: string,
    @Body() dto: UpdateLessonProgressDto,
    @CurrentUser('sub') studentId: string,
  ) {
    return this.learningService.updateLessonProgress(tenantId, lessonId, studentId, dto);
  }
}
