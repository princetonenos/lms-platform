import { IsString, IsOptional } from 'class-validator';

export class FeeStructureFiltersDto {
  @IsString()
  @IsOptional()
  yearId?: string;
}
