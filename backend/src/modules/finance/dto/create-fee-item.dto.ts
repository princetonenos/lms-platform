import { IsString, IsOptional, IsNumber, IsBoolean } from 'class-validator';

export class CreateFeeItemDto {
  @IsString()
  structureId!: string;

  @IsString()
  name!: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsNumber()
  amount!: number;

  @IsBoolean()
  @IsOptional()
  isMandatory?: boolean;

  @IsString()
  @IsOptional()
  frequency?: string;
}
