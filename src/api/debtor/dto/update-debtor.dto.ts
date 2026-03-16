import { PartialType } from '@nestjs/swagger';
import { CreateDebtorDto } from './create-debtor.dto';
import { IsArray, IsOptional, Matches } from 'class-validator';
import { Transform } from 'class-transformer';

export class UpdateDebtorDto extends PartialType(CreateDebtorDto) {
  @IsOptional()
  @IsArray()
  @Matches(/^(\+998|998|8)?(33|71|90|91|93|94|95|97|98|99)\d{7}$/, {
    each: true,
    message: 'Each phone number must be a valid Uzbekistan phone number',
  })
  @Transform(({ value }) => {
    if (!value) return undefined;
    return Array.isArray(value) ? value : [value];
  })
  phone_numbers?: string[];
}