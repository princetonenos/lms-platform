import { IsString, IsOptional, IsObject } from 'class-validator';

export class CreateCourseDto {
  @IsString()
  yearId!: string;

  @IsString()
  classId!: string;

  @IsString()
  @IsOptional()
  streamId?: string;

  @IsString()
  subjectId!: string;

  @IsString()
  teacherId!: string;

  @IsString()
  title!: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  syllabus?: string;

  @IsObject()
  @IsOptional()
  settings?: Record<string, unknown>;
}
