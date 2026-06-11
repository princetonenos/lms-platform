import { IsString, IsOptional, IsNumber, IsBoolean, IsArray, IsDateString } from 'class-validator';

class QuizQuestionDto {
  @IsString()
  questionText!: string;

  @IsString()
  questionType!: string;

  @IsArray()
  @IsOptional()
  options?: string[];

  @IsString()
  @IsOptional()
  correctAnswer?: string;

  @IsNumber()
  marks!: number;

  @IsString()
  @IsOptional()
  explanation?: string;

  @IsNumber()
  position!: number;
}

export class CreateQuizDto {
  @IsString()
  courseId!: string;

  @IsString()
  @IsOptional()
  lessonId?: string;

  @IsString()
  title!: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsNumber()
  @IsOptional()
  timeLimitMin?: number;

  @IsNumber()
  @IsOptional()
  maxAttempts?: number;

  @IsNumber()
  @IsOptional()
  passingScore?: number;

  @IsBoolean()
  @IsOptional()
  shuffleQuestions?: boolean;

  @IsBoolean()
  @IsOptional()
  showCorrectAnswers?: boolean;

  @IsDateString()
  @IsOptional()
  dueDate?: string;

  @IsArray()
  questions!: QuizQuestionDto[];
}
