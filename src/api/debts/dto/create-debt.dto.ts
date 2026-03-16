import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsString, IsOptional, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateDebtDto {
  @ApiProperty({
    example: 'Telefon qarzi',
    description: 'Qarzning nomi (masalan: Telefon qarzi, Mashina ta’miri)',
  })
  @IsString()
  debt_name: string;

  @ApiProperty({
    example: 5000000,
    description: 'Qarzning umumiy summasi (qancha pul qarz olingan)',
  })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  total_amount: number;

  @ApiProperty({
    example: 12,
    description: 'Qarz muddati (oylarda, masalan: 12 oy)',
  })
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  total_month: number;

  @ApiProperty({
    example: 5,
    description: 'Har oy to‘lov qilinadigan kun (1–28 oralig‘ida)',
  })
  @Type(() => Number)
  @IsNumber()
  payment_day: number;

  @ApiProperty({
    example: 'iPhone 15 Pro Max sotib olindi',
    description: 'Qarz tavsifi yoki izohi',
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    example: 1,
    description: 'Store ID (qarz qaysi do‘konga tegishli)',
  })
  @Type(() => Number)
  @IsNumber()
  store_id: number;

  @ApiProperty({
    example: 14,
    description: 'Debtor ID (qarzdor kimligi)',
  })
  @Type(() => Number)
  @IsNumber()
  debtor_id: number;
}