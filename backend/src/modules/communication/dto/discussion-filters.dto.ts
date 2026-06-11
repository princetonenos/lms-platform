import { IsString, IsOptional } from 'class-validator';

export class DiscussionFiltersDto {
  @IsString()
  @IsOptional()
  courseId?: string;

  @IsString()
  @IsOptional()
  classId?: string;
}
