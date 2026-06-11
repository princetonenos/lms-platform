import { IsString, IsOptional, IsNumber } from 'class-validator';

export class GradeSubmissionDto {
  @IsNumber()
  marks!: number;

  @IsString()
  @IsOptional()
  feedback?: string;

  @IsString()
  @IsOptional()
  status?: string;
}
