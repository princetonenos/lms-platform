import {
  Injectable, NotFoundException, BadRequestException,
} from '@nestjs/common';
import { Prisma, AssignmentStatus } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';
import {
  CreateExamDto, ExamFiltersDto, CreateExamScheduleDto,
  CreateQuizDto, QuizFiltersDto,
  CreateAssignmentDto, AssignmentFiltersDto,
  SubmitAssignmentDto, GradeSubmissionDto,
  CreateGradingScaleDto, GradebookFiltersDto,
} from './dto';

@Injectable()
export class AssessmentService {
  constructor(private prisma: PrismaService) {}

  // ─── Exams ───

  async createExam(tenantId: string, data: CreateExamDto, userId: string) {
    const startDate = new Date(data.startDate);
    const endDate = new Date(data.endDate);
    if (endDate <= startDate) {
      throw new BadRequestException('End date must be after start date');
    }
    return this.prisma.exam.create({
      data: {
        tenant_id: tenantId,
        year_id: data.yearId,
        term_id: data.termId,
        exam_type_id: data.examTypeId,
        name: data.name,
        start_date: startDate,
        end_date: endDate,
        description: data.description,
        settings: (data.settings || {}) as Prisma.InputJsonValue,
        created_by: userId,
      },
      include: {
        year: true,
        term: true,
        exam_type: true,
      },
    });
  }

  async findAllExams(tenantId: string, filters?: ExamFiltersDto) {
    return this.prisma.exam.findMany({
      where: {
        tenant_id: tenantId,
        ...(filters?.yearId && { year_id: filters.yearId }),
        ...(filters?.termId && { term_id: filters.termId }),
        ...(filters?.status && { status: filters.status as AssignmentStatus }),
      },
      orderBy: { start_date: 'desc' },
      include: {
        year: true,
        term: true,
        exam_type: true,
        _count: { select: { schedules: true } },
      },
    });
  }

  async findOneExam(id: string, tenantId: string) {
    const exam = await this.prisma.exam.findFirst({
      where: { id, tenant_id: tenantId },
      include: {
        year: true,
        term: true,
        exam_type: true,
        schedules: {
          where: { deleted_at: null },
          include: {
            class: true,
            subject: true,
            _count: { select: { results: true } },
          },
        },
      },
    });
    if (!exam) throw new NotFoundException('Exam not found');
    return exam;
  }

  async publishExam(id: string, tenantId: string) {
    const existing = await this.prisma.exam.findFirst({
      where: { id, tenant_id: tenantId },
    });
    if (!existing) throw new NotFoundException('Exam not found');
    return this.prisma.exam.update({
      where: { id },
      data: { status: 'published' },
    });
  }

  // ─── Exam Schedules ───

  async createExamSchedule(tenantId: string, data: CreateExamScheduleDto) {
    return this.prisma.examSchedule.create({
      data: {
        tenant_id: tenantId,
        exam_id: data.examId,
        class_id: data.classId,
        subject_id: data.subjectId,
        exam_date: new Date(data.examDate),
        start_time: data.startTime,
        end_time: data.endTime,
        room_id: data.roomId,
        max_marks: data.maxMarks,
        pass_marks: data.passMarks,
        instructions: data.instructions,
      },
      include: {
        class: true,
        subject: true,
      },
    });
  }

  // ─── Quizzes ───

  async createQuiz(tenantId: string, data: CreateQuizDto, userId: string) {
    return this.prisma.$transaction(async (tx) => {
      const quiz = await tx.quiz.create({
        data: {
          tenant_id: tenantId,
          course_id: data.courseId,
          lesson_id: data.lessonId,
          title: data.title,
          description: data.description,
          time_limit_min: data.timeLimitMin,
          max_attempts: data.maxAttempts || 1,
          passing_score: data.passingScore,
          shuffle_questions: data.shuffleQuestions ?? true,
          show_correct_answers: data.showCorrectAnswers ?? false,
          due_date: data.dueDate ? new Date(data.dueDate) : undefined,
          created_by: userId,
        },
      });

      if (data.questions?.length) {
        await tx.question.createMany({
          data: data.questions.map((q) => ({
            tenant_id: tenantId,
            quiz_id: quiz.id,
            question: q.questionText,
            type: q.questionType as Prisma.QuestionCreateWithoutQuizInput['type'],
            options: q.options || [],
            correct_answer: q.correctAnswer,
            points: q.marks,
            created_by: userId,
            explanation: q.explanation,
            position: q.position,
          })),
        });
      }

      return tx.quiz.findUnique({
        where: { id: quiz.id },
        include: { questions: { orderBy: { position: 'asc' } } },
      });
    });
  }

  async findAllQuizzes(tenantId: string, filters?: QuizFiltersDto) {
    return this.prisma.quiz.findMany({
      where: {
        tenant_id: tenantId,
        ...(filters?.courseId && { course_id: filters.courseId }),
        ...(filters?.status && { status: filters.status as AssignmentStatus }),
      },
      orderBy: { created_at: 'desc' },
      include: {
        course: true,
        _count: { select: { questions: true, attempts: true } },
      },
    });
  }

  async findOneQuiz(id: string, tenantId: string, includeAnswers = false) {
    const quiz = await this.prisma.quiz.findFirst({
      where: { id, tenant_id: tenantId },
      include: {
        course: true,
        questions: {
          where: { deleted_at: null },
          orderBy: { position: 'asc' },
          select: {
            id: true,
            question: true,
            type: true,
            options: true,
            points: true,
            position: true,
            ...(includeAnswers && {
              correct_answer: true,
              explanation: true,
            }),
          },
        },
      },
    });
    if (!quiz) throw new NotFoundException('Quiz not found');
    return quiz;
  }

  async publishQuiz(id: string, tenantId: string) {
    const existing = await this.prisma.quiz.findFirst({
      where: { id, tenant_id: tenantId },
    });
    if (!existing) throw new NotFoundException('Quiz not found');
    return this.prisma.quiz.update({
      where: { id },
      data: { status: 'published' },
    });
  }

  // ─── Quiz Attempts ───

  async startQuizAttempt(tenantId: string, quizId: string, studentId: string) {
    const quiz = await this.prisma.quiz.findFirst({
      where: { id: quizId, tenant_id: tenantId },
    });
    if (!quiz) throw new NotFoundException('Quiz not found');

    const attemptCount = await this.prisma.quizAttempt.count({
      where: { quiz_id: quizId, student_id: studentId },
    });

    if (quiz.max_attempts && attemptCount >= quiz.max_attempts) {
      throw new BadRequestException('Maximum attempts reached');
    }

    const attempt = await this.prisma.quizAttempt.create({
      data: {
        tenant_id: tenantId,
        quiz_id: quizId,
        student_id: studentId,
        status: 'in_progress',
        started_at: new Date(),
      },
    });

    return attempt;
  }

  async submitQuizAttempt(
    tenantId: string,
    attemptId: string,
    studentId: string,
    answers: Record<string, string>,
  ) {
    return this.prisma.$transaction(async (tx) => {
      const attempt = await tx.quizAttempt.findFirst({
        where: { id: attemptId, student_id: studentId, tenant_id: tenantId },
        include: {
          quiz: {
            include: {
              questions: { where: { deleted_at: null } },
            },
          },
        },
      });

      if (!attempt) throw new NotFoundException('Attempt not found');
      if (attempt.status !== 'in_progress') {
        throw new BadRequestException('Attempt already submitted');
      }

      let totalScore = 0;
      const questionMap = new Map(attempt.quiz.questions.map((q) => [q.id, q]));

      for (const [questionId, answer] of Object.entries(answers)) {
        const question = questionMap.get(questionId);
        if (!question) continue;

        const isCorrect = question.correct_answer === answer;
        const score = isCorrect ? question.points : 0;
        totalScore += Number(score);

        await tx.quizResponse.create({
          data: {
            tenant_id: tenantId,
            attempt_id: attemptId,
            question_id: questionId,
            answer: answer,
            is_correct: isCorrect,
            score: score,
          },
        });
      }

      const maxScore = attempt.quiz.questions.reduce((sum, q) => sum + Number(q.points), 0);
      const percentage = maxScore > 0 ? (totalScore / maxScore) * 100 : 0;
      const passed = attempt.quiz.passing_score
        ? percentage >= Number(attempt.quiz.passing_score)
        : null;

      const updated = await tx.quizAttempt.update({
        where: { id: attemptId },
        data: {
          status: 'submitted',
          submitted_at: new Date(),
          total_score: totalScore,
          max_score: maxScore,
          percentage,
          passed,
          time_taken_min: Math.round(
            (Date.now() - attempt.started_at.getTime()) / 60000,
          ),
        },
      });

      return updated;
    });
  }

  // ─── Assignments ───

  async createAssignment(tenantId: string, data: CreateAssignmentDto, userId: string) {
    return this.prisma.assignment.create({
      data: {
        tenant_id: tenantId,
        course_id: data.courseId,
        title: data.title,
        instructions: data.instructions || data.description,
        due_date: data.dueDate ? new Date(data.dueDate) : undefined,
        max_points: data.maxPoints,
        allow_late: data.allowLate ?? false,
        created_by: userId,
      },
      include: { course: true },
    });
  }

  async findAllAssignments(tenantId: string, filters?: AssignmentFiltersDto) {
    return this.prisma.assignment.findMany({
      where: {
        tenant_id: tenantId,
        ...(filters?.courseId && { course_id: filters.courseId }),
        ...(filters?.status && { status: filters.status as AssignmentStatus }),
      },
      orderBy: { created_at: 'desc' },
      include: {
        course: true,
        _count: { select: { assignmentSubmissions: true } },
      },
    });
  }

  async findOneAssignment(id: string, tenantId: string) {
    const assignment = await this.prisma.assignment.findFirst({
      where: { id, tenant_id: tenantId },
      include: {
        course: true,
        assignmentSubmissions: {
          where: { deleted_at: null },
          include: {
            student: { include: { profile: true } },
          },
        },
      },
    });
    if (!assignment) throw new NotFoundException('Assignment not found');
    return assignment;
  }

  async publishAssignment(id: string, tenantId: string) {
    const existing = await this.prisma.assignment.findFirst({
      where: { id, tenant_id: tenantId },
    });
    if (!existing) throw new NotFoundException('Assignment not found');
    return this.prisma.assignment.update({
      where: { id },
      data: { status: 'published' },
    });
  }

  // ─── Assignment Submissions ───

  async submitAssignment(
    tenantId: string,
    assignmentId: string,
    studentId: string,
    data: SubmitAssignmentDto,
  ) {
    const assignment = await this.prisma.assignment.findFirst({
      where: { id: assignmentId, tenant_id: tenantId },
    });
    if (!assignment) throw new NotFoundException('Assignment not found');

    const now = new Date();
    if (assignment.due_date && now > assignment.due_date && !assignment.allow_late) {
      throw new BadRequestException('Assignment deadline has passed');
    }

    return this.prisma.assignmentSubmission.upsert({
      where: {
        assignment_id_student_id: {
          assignment_id: assignmentId,
          student_id: studentId,
        },
      },
      create: {
        tenant_id: tenantId,
        assignment_id: assignmentId,
        student_id: studentId,
        content: data.content,
        file_url: data.fileUrl,
        file_name: data.fileName,
        status: 'submitted',
        submitted_at: now,
        is_late: assignment.due_date ? now > assignment.due_date : false,
      },
      update: {
        content: data.content,
        file_url: data.fileUrl,
        file_name: data.fileName,
        status: 'submitted',
        submitted_at: now,
        is_late: assignment.due_date ? now > assignment.due_date : false,
      },
    });
  }

  async gradeSubmission(
    tenantId: string,
    submissionId: string,
    data: GradeSubmissionDto,
    gradedBy: string,
  ) {
    const existing = await this.prisma.assignmentSubmission.findFirst({
      where: { id: submissionId, tenant_id: tenantId },
      include: { assignment: true },
    });
    if (!existing) throw new NotFoundException('Submission not found');
    return this.prisma.assignmentSubmission.update({
      where: { id: submissionId },
      data: {
        marks: data.marks,
        feedback: data.feedback,
        status: (data.status || 'graded') as Prisma.AssignmentSubmissionUpdateInput['status'],
        graded_at: new Date(),
        graded_by: gradedBy,
      },
    });
  }

  // ─── Grading Scales ───

  async createGradingScale(tenantId: string, data: CreateGradingScaleDto, userId: string) {
    return this.prisma.$transaction(async (tx) => {
      if (data.isDefault) {
        await tx.gradingScale.updateMany({
          where: { tenant_id: tenantId },
          data: { is_default: false },
        });
      }

      const scale = await tx.gradingScale.create({
        data: {
          tenant_id: tenantId,
          name: data.name,
          description: data.description,
          is_default: data.isDefault ?? false,
          created_by: userId,
        },
      });

      if (data.levels?.length) {
        await tx.gradingLevel.createMany({
          data: data.levels.map((l) => ({
            scale_id: scale.id,
            name: l.name,
            min_score: l.minScore,
            max_score: l.maxScore,
            grade_point: l.gradePoint,
            color: l.color,
            description: l.description,
          })),
        });
      }

      return tx.gradingScale.findUnique({
        where: { id: scale.id },
        include: { levels: { orderBy: { min_score: 'desc' } } },
      });
    });
  }

  async findAllGradingScales(tenantId: string) {
    return this.prisma.gradingScale.findMany({
      where: { tenant_id: tenantId },
      include: { levels: { orderBy: { min_score: 'desc' } } },
      orderBy: { created_at: 'desc' },
    });
  }

  // ─── Gradebook ───

  async getStudentGrades(tenantId: string, studentId: string, filters?: GradebookFiltersDto) {
    const where = {
      tenant_id: tenantId,
      student_id: studentId,
      ...(filters?.yearId && { year_id: filters.yearId }),
      ...(filters?.termId && { term_id: filters.termId }),
    };

    const [examResults, quizAttempts, assignmentSubs] = await Promise.all([
      this.prisma.examResult.findMany({
        where,
        include: {
          schedule: {
            include: {
              subject: true,
              exam: { include: { exam_type: true } },
            },
          },
        },
        orderBy: { created_at: 'desc' },
      }),
      this.prisma.quizAttempt.findMany({
        where: {
          ...where,
          status: 'submitted',
        },
        include: {
          quiz: { include: { course: { include: { subject: true } } } },
        },
        orderBy: { submitted_at: 'desc' },
      }),
      this.prisma.assignmentSubmission.findMany({
        where: {
          tenant_id: tenantId,
          student_id: studentId,
          status: { in: ['submitted', 'graded'] },
        },
        include: {
          assignment: { include: { course: { include: { subject: true } } } },
        },
        orderBy: { submitted_at: 'desc' },
      }),
    ]);

    return {
      examResults,
      quizAttempts,
      assignmentSubmissions: assignmentSubs,
    };
  }

  async getClassGradebook(
    tenantId: string,
    classId: string,
    filters?: GradebookFiltersDto,
  ) {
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

    const [examResults, assignmentSubs] = await Promise.all([
      this.prisma.examResult.findMany({
        where: {
          tenant_id: tenantId,
          student_id: { in: studentIds },
          ...(filters?.termId && { term_id: filters.termId }),
        },
        include: {
          schedule: { include: { subject: true } },
        },
      }),
      this.prisma.assignmentSubmission.findMany({
        where: {
          tenant_id: tenantId,
          student_id: { in: studentIds },
          status: 'graded',
          ...(filters?.subjectId && {
            assignment: {
              course: { subject_id: filters.subjectId },
            },
          }),
        },
        include: {
          assignment: { include: { course: { include: { subject: true } } } },
        },
      }),
    ]);

    return {
      students,
      examResults,
      assignmentSubmissions: assignmentSubs,
    };
  }
}
