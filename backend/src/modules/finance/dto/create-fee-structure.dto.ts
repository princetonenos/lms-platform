import { IsString, IsOptional, IsNumber, IsDateString } from 'class-validator';

export class CreateFeeStructureDto {
  @IsString()
  name!: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  academicYearId!: string;

  @IsNumber()
  amount!: number;

  @IsDateString()
  @IsOptional()
  dueDate?: string;

  @IsNumber()
  @IsOptional()
  lateFeeAmount?: number;

  @IsString()
  @IsOptional()
  lateFeeType?: string;
}
