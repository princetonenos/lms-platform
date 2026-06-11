import { IsOptional, IsDateString } from 'class-validator';

export class StudentAttendanceFiltersDto {
  @IsDateString()
  @IsOptional()
  dateFrom?: string;

  @IsDateString()
  @IsOptional()
  dateTo?: string;
}
