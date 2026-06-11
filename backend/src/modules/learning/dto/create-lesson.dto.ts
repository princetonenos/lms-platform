import { IsString, IsOptional, IsNumber, IsBoolean } from 'class-validator';

export class CreateLessonDto {
  @IsString()
  moduleId!: string;

  @IsString()
  title!: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  contentType?: string;

  @IsString()
  @IsOptional()
  content?: string;

  @IsString()
  @IsOptional()
  contentUrl?: string;

  @IsString()
  @IsOptional()
  externalUrl?: string;

  @IsNumber()
  @IsOptional()
  durationMin?: number;

  @IsNumber()
  @IsOptional()
  position?: number;

  @IsBoolean()
  @IsOptional()
  allowComments?: boolean;
}
