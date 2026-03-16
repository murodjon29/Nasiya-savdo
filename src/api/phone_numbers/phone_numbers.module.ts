import { Module } from '@nestjs/common';
import { PhoneNumbersService } from './phone_numbers.service';
import { PhoneNumbersController } from './phone_numbers.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PhoneNumber } from 'src/core/entities/phone_number.entity';

@Module({
  imports: [TypeOrmModule.forFeature([PhoneNumber])],
  controllers: [PhoneNumbersController],
  providers: [PhoneNumbersService],
})
export class PhoneNumbersModule {}
