// create-debtor.dto.ts
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsArray,
  ArrayMaxSize,
  Matches,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateDebtorDto {
  @ApiProperty({ example: 'Muhammadaziz Gulomov' })
  @IsString()
  @IsNotEmpty()
  full_name: string;

  @ApiProperty({ example: 'Toshkent' })
  @IsString()
  @IsNotEmpty()
  address: string;

  @ApiPropertyOptional({ example: 'he is very angry' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    example: ['+998901234567', '+998911234567'],
    type: [String],
    description: 'List of phone numbers (minimum 1, maximum 3)',
  })
  @IsArray()
  @Matches(/^(\+998|998|8)?(33|71|90|91|93|94|95|97|98|99)\d{7}$/, {
    each: true,
    message: 'Each phone number must be a valid Uzbekistan phone number',
  })
  phone_numbers: string[];

  @IsArray()
  @IsOptional()
  @ArrayMaxSize(5)
  images?: string[];
}