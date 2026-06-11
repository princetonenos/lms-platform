import { IsString, IsOptional, IsDateString, IsArray } from 'class-validator';

export class AssignFeeDto {
  @IsString()
  structureId!: string;

  @IsString()
  studentId!: string;

  @IsArray()
  items!: Array<{ itemId: string; amount: number; discount?: number }>;

  @IsDateString()
  @IsOptional()
  dueDate?: string;

  @IsString()
  @IsOptional()
  notes?: string;
}
