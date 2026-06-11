import { IsString, IsOptional, IsBoolean } from 'class-validator';

export class CreateDiscussionDto {
  @IsString()
  @IsOptional()
  courseId?: string;

  @IsString()
  @IsOptional()
  classId?: string;

  @IsString()
  title!: string;

  @IsString()
  content!: string;

  @IsBoolean()
  @IsOptional()
  isPinned?: boolean;
}
