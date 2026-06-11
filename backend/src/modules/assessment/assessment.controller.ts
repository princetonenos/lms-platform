import {
  Controller, Get, Post, Patch, Body, Param, Query, UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AssessmentService } from './assessment.service';
import {
  CreateExamDto, ExamFiltersDto, CreateExamScheduleDto,
  CreateQuizDto, QuizFiltersDto,
  CreateAssignmentDto, AssignmentFiltersDto,
  SubmitAssignmentDto, GradeSubmissionDto,
  CreateGradingScaleDto, GradebookFiltersDto,
} from './dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { TenantGuard } from '../../common/guards/tenant.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { TenantId } from '../../common/decorators/tenant.decorator';

@ApiTags('Assessment')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, TenantGuard)
@Controller('assessment')
export class AssessmentController {
  constructor(private readonly assessmentService: AssessmentService) {}

  // ─── Exams ───

  @Post('exams')
  @Roles('institution_admin', 'teacher')
  @RequirePermissions('exam:create:own')
  createExam(
    @TenantId() tenantId: string,
    @Body() dto: CreateExamDto,
    @CurrentUser('sub') userId: string,
  ) {
    return this.assessmentService.createExam(tenantId, dto, userId);
  }

  @Get('exams')
  findAllExams(
    @TenantId() tenantId: string,
    @Query() query: ExamFiltersDto,
  ) {
    return this.assessmentService.findAllExams(tenantId, query);
  }

  @Get('exams/:id')
  findOneExam(
    @Param('id') id: string,
    @TenantId() tenantId: string,
  ) {
    return this.assessmentService.findOneExam(id, tenantId);
  }

  @Patch('exams/:id/publish')
  @Roles('institution_admin', 'teacher')
  @RequirePermissions('exam:update:own')
  publishExam(
    @Param('id') id: string,
    @TenantId() tenantId: string,
  ) {
    return this.assessmentService.publishExam(id, tenantId);
  }

  @Post('exam-schedules')
  @Roles('institution_admin', 'teacher')
  @RequirePermissions('exam:create:own')
  createExamSchedule(
    @TenantId() tenantId: string,
    @Body() dto: CreateExamScheduleDto,
  ) {
    return this.assessmentService.createExamSchedule(tenantId, dto);
  }

  // ─── Quizzes ───

  @Post('quizzes')
  @Roles('institution_admin', 'teacher')
  @RequirePermissions('quiz:create:own')
  createQuiz(
    @TenantId() tenantId: string,
    @Body() dto: CreateQuizDto,
    @CurrentUser('sub') userId: string,
  ) {
    return this.assessmentService.createQuiz(tenantId, dto, userId);
  }

  @Get('quizzes')
  findAllQuizzes(
    @TenantId() tenantId: string,
    @Query() query: QuizFiltersDto,
  ) {
    return this.assessmentService.findAllQuizzes(tenantId, query);
  }

  @Get('quizzes/:id')
  findOneQuiz(
    @Param('id') id: string,
    @TenantId() tenantId: string,
  ) {
    return this.assessmentService.findOneQuiz(id, tenantId);
  }

  @Patch('quizzes/:id/publish')
  @Roles('institution_admin', 'teacher')
  @RequirePermissions('quiz:update:own')
  publishQuiz(
    @Param('id') id: string,
    @TenantId() tenantId: string,
  ) {
    return this.assessmentService.publishQuiz(id, tenantId);
  }

  @Post('quizzes/:id/start')
  @Roles('student')
  @RequirePermissions('quiz_attempt:create:own')
  startQuizAttempt(
    @Param('id') quizId: string,
    @TenantId() tenantId: string,
    @CurrentUser('sub') studentId: string,
  ) {
    return this.assessmentService.startQuizAttempt(tenantId, quizId, studentId);
  }

  @Post('quiz-attempts/:id/submit')
  @Roles('student')
  @RequirePermissions('quiz_attempt:update:own')
  submitQuizAttempt(
    @Param('id') attemptId: string,
    @TenantId() tenantId: string,
    @CurrentUser('sub') studentId: string,
    @Body() dto: { answers: Record<string, string> },
  ) {
    return this.assessmentService.submitQuizAttempt(tenantId, attemptId, studentId, dto.answers);
  }

  // ─── Assignments ───

  @Post('assignments')
  @Roles('institution_admin', 'teacher')
  @RequirePermissions('assignment:create:own')
  createAssignment(
    @TenantId() tenantId: string,
    @Body() dto: CreateAssignmentDto,
    @CurrentUser('sub') userId: string,
  ) {
    return this.assessmentService.createAssignment(tenantId, dto, userId);
  }

  @Get('assignments')
  findAllAssignments(
    @TenantId() tenantId: string,
    @Query() query: AssignmentFiltersDto,
  ) {
    return this.assessmentService.findAllAssignments(tenantId, query);
  }

  @Get('assignments/:id')
  findOneAssignment(
    @Param('id') id: string,
    @TenantId() tenantId: string,
  ) {
    return this.assessmentService.findOneAssignment(id, tenantId);
  }

  @Patch('assignments/:id/publish')
  @Roles('institution_admin', 'teacher')
  @RequirePermissions('assignment:update:own')
  publishAssignment(
    @Param('id') id: string,
    @TenantId() tenantId: string,
  ) {
    return this.assessmentService.publishAssignment(id, tenantId);
  }

  @Post('assignments/:id/submit')
  @Roles('student')
  @RequirePermissions('assignment_submission:create:own')
  submitAssignment(
    @Param('id') assignmentId: string,
    @TenantId() tenantId: string,
    @CurrentUser('sub') studentId: string,
    @Body() dto: SubmitAssignmentDto,
  ) {
    return this.assessmentService.submitAssignment(tenantId, assignmentId, studentId, dto);
  }

  @Patch('assignment-submissions/:id/grade')
  @Roles('institution_admin', 'teacher')
  @RequirePermissions('assignment_submission:update:own')
  gradeSubmission(
    @Param('id') submissionId: string,
    @TenantId() tenantId: string,
    @CurrentUser('sub') userId: string,
    @Body() dto: GradeSubmissionDto,
  ) {
    return this.assessmentService.gradeSubmission(tenantId, submissionId, dto, userId);
  }

  // ─── Grading ───

  @Post('grading-scales')
  @Roles('institution_admin')
  @RequirePermissions('grading_scale:create:institution')
  createGradingScale(
    @TenantId() tenantId: string,
    @Body() dto: CreateGradingScaleDto,
    @CurrentUser('sub') userId: string,
  ) {
    return this.assessmentService.createGradingScale(tenantId, dto, userId);
  }

  @Get('grading-scales')
  findAllGradingScales(
    @TenantId() tenantId: string,
  ) {
    return this.assessmentService.findAllGradingScales(tenantId);
  }

  @Get('gradebook/student/:id')
  @Roles('student', 'parent', 'teacher', 'institution_admin')
  @RequirePermissions('gradebook:read:own')
  getStudentGrades(
    @Param('id') studentId: string,
    @TenantId() tenantId: string,
    @Query() query: GradebookFiltersDto,
  ) {
    return this.assessmentService.getStudentGrades(tenantId, studentId, query);
  }

  @Get('gradebook/class/:id')
  @Roles('teacher', 'institution_admin')
  @RequirePermissions('gradebook:read:class')
  getClassGradebook(
    @Param('id') classId: string,
    @TenantId() tenantId: string,
    @Query() query: GradebookFiltersDto,
  ) {
    return this.assessmentService.getClassGradebook(tenantId, classId, query);
  }
}
