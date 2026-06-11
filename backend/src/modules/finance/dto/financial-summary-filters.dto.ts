import { IsString, IsOptional, IsNumber } from 'class-validator';

export class FinancialSummaryFiltersDto {
  @IsString()
  @IsOptional()
  yearId?: string;

  @IsNumber()
  @IsOptional()
  month?: number;

  @IsNumber()
  @IsOptional()
  year?: number;
}
