import { ApiProperty } from "@nestjs/swagger";
import { IsEnum, IsNotEmpty, IsNumber, IsOptional } from "class-validator";
import { PaymentType } from "src/common/enum";

export class CreatePaymentDto {
    @ApiProperty({
    description: 'Payment amount',
    example: 150.25,
  })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  sum: number;

  @ApiProperty({
    description: 'Payment type',
    enum: PaymentType,
  })
  @IsNotEmpty()
  @IsEnum(PaymentType)
  type: PaymentType;

  @ApiProperty({
    description: 'Associated Debt ID',
    example: '2',
  })
  @IsNumber()
  debtId: number;

  @IsNumber()
  storeId: number;
}
