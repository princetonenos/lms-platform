import { IsString, IsOptional, IsDateString } from 'class-validator';

export class CreateAnnouncementDto {
  @IsString()
  title!: string;

  @IsString()
  content!: string;

  @IsString()
  targetType!: string;

  @IsString()
  @IsOptional()
  targetId?: string;

  @IsString()
  @IsOptional()
  priority?: string;

  @IsDateString()
  @IsOptional()
  publishAt?: string;

  @IsDateString()
  @IsOptional()
  expiresAt?: string;
}
