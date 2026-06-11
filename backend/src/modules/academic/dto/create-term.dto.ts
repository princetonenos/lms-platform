import { IsString, IsNotEmpty, IsDateString, IsBoolean, IsOptional, IsNumberString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateTermDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  @IsString()
  @IsNotEmpty()
  yearId!: string;

  @ApiProperty({ example: 'Term 1' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ enum: ['semester', 'trimester', 'quarter', 'custom'] })
  @IsString()
  @IsNotEmpty()
  type!: string;

  @ApiProperty({ example: '2025-01-01' })
  @IsDateString()
  startDate!: string;

  @ApiProperty({ example: '2025-04-30' })
  @IsDateString()
  endDate!: string;

  @ApiProperty({ required: false, default: false })
  @IsOptional()
  @IsBoolean()
  isCurrent?: boolean;

  @ApiProperty({ required: false, default: '1.00' })
  @IsOptional()
  @IsNumberString()
  weight?: string;
}
