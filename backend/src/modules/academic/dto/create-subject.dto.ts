import { IsString, IsNotEmpty, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateSubjectDto {
  @ApiProperty({ example: 'Mathematics' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ required: false, example: 'MATH' })
  @IsOptional()
  @IsString()
  code?: string;

  @ApiProperty({ required: false, example: 'sciences' })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiProperty({ required: false, example: 'Core mathematics curriculum' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ required: false, example: '#2563EB' })
  @IsOptional()
  @IsString()
  color?: string;

  @ApiProperty({ required: false, example: 'calculator' })
  @IsOptional()
  @IsString()
  icon?: string;
}
