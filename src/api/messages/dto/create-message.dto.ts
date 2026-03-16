import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class CreateMessageDto {
  @ApiProperty({
    example: 'This is a message',
    description: 'The connect of the message',
  })
  @IsString()
  message: string;

  @ApiPropertyOptional({
    example: 'This is a message',
    description: 'The connect of the message',
  })
  @IsOptional()
  store_id: number;

  @ApiPropertyOptional({
    example: 'This is a message',
    description: 'The connect of the message',
  })
  @IsOptional()
  debtor_id: number;

  @ApiProperty({
    description: 'debter number',
    example: '+998907875101',
  })
  @IsString()
  phone_number: string;
}
