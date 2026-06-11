import { IsString, IsOptional, IsNumber, IsArray } from 'class-validator';

export class CreateModuleDto {
  @IsString()
  courseId!: string;

  @IsString()
  title!: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsNumber()
  @IsOptional()
  position?: number;

  @IsArray()
  @IsOptional()
  prerequisites?: string[];
}
