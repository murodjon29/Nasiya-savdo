import {
  IsBoolean,
  IsEmail,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPhoneNumber,
  IsString,
  IsStrongPassword,
  MinLength,
} from 'class-validator';

export class CreateStoreDto {
  @IsString({ message: 'FULL_NAME_STRING' })
  @IsNotEmpty({ message: 'FULL_NAME_EMPTY' })
  @MinLength(3, { message: 'FULL_NAME_TOO_SHORT' })
  full_name: string;

  @IsString({ message: 'LOGIN_STRING' })
  @IsNotEmpty({ message: 'LOGIN_EMPTY' })
  @MinLength(3, { message: 'LOGIN_TOO_SHORT' })
  login: string;

  @IsString({ message: 'PASSWORD_STRING' })
  @IsNotEmpty({ message: 'PASSWORD_EMPTY' })
  @IsStrongPassword({}, { message: 'PASSWORD_WEAK' })
  password: string;

  @IsString({ message: 'PHONE_NUMBER_STRING' })
  @IsNotEmpty({ message: 'PHONE_NUMBER_EMPTY' })
  @IsPhoneNumber('UZ', { message: 'PHONE_NUMBER_INVALID' })
  phone_number: string;

  @IsEmail({}, { message: 'EMAIL_INVALID' })
  @IsNotEmpty({ message: 'EMAIL_EMPTY' })
  email: string;

  @IsNumber({}, { message: 'PIN_CODE_NUMBER' })
  @IsNotEmpty({ message: 'PIN_CODE_EMPTY' })
  pin_code: number;

  @IsOptional()
  @IsBoolean({ message: 'IS_ACTIVE_BOOLEAN' })
  is_active?: boolean;

  @IsOptional()
  @IsBoolean({ message: 'IS_BLOCKED_BOOLEAN' })
  is_blocked?: boolean;

  @IsOptional()
  file?: any;
}
