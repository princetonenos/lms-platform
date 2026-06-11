import { IsString, IsOptional, IsBoolean } from 'class-validator';

export class AnnouncementFiltersDto {
  @IsString()
  @IsOptional()
  targetType?: string;

  @IsString()
  @IsOptional()
  targetId?: string;

  @IsBoolean()
  @IsOptional()
  isRead?: boolean;
}
