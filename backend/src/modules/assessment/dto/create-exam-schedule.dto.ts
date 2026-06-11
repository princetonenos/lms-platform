import { IsString, IsOptional, IsDateString, IsNumber } from 'class-validator';

export class CreateExamScheduleDto {
  @IsString()
  examId!: string;

  @IsString()
  classId!: string;

  @IsString()
  subjectId!: string;

  @IsDateString()
  examDate!: string;

  @IsString()
  startTime!: string;

  @IsString()
  endTime!: string;

  @IsString()
  @IsOptional()
  roomId?: string;

  @IsNumber()
  maxMarks!: number;

  @IsNumber()
  passMarks!: number;

  @IsString()
  @IsOptional()
  instructions?: string;
}
