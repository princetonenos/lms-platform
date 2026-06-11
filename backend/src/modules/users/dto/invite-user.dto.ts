import { IsEmail, IsString, IsOptional, IsDateString } from 'class-validator';

export class InviteUserDto {
  @IsEmail()
  email!: string;

  @IsString()
  first_name!: string;

  @IsString()
  last_name!: string;

  @IsString()
  @IsOptional()
  phone?: string;

  @IsString()
  @IsOptional()
  gender?: string;

  @IsDateString()
  @IsOptional()
  date_of_birth?: string;

  @IsString()
  role!: string;

  @IsString()
  @IsOptional()
  employee_id?: string;

  @IsString()
  @IsOptional()
  specialization?: string;

  @IsString()
  @IsOptional()
  admission_number?: string;

  @IsString()
  @IsOptional()
  class_id?: string;

  @IsString()
  @IsOptional()
  relationship?: string;
}
