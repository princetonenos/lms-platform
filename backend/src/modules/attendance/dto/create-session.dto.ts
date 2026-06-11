import { IsString, IsOptional, IsDateString } from 'class-validator';

export class CreateSessionDto {
  @IsString()
  classId!: string;

  @IsString()
  @IsOptional()
  streamId?: string;

  @IsString()
  @IsOptional()
  subjectId?: string;

  @IsString()
  teacherId!: string;

  @IsDateString()
  date!: string;

  @IsString()
  @IsOptional()
  sessionType?: string;

  @IsString()
  @IsOptional()
  startTime?: string;

  @IsString()
  @IsOptional()
  endTime?: string;
}
