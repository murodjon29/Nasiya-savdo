import { Module } from '@nestjs/common';
import { DebtorService } from './debtor.service';
import { DebtorController } from './debtor.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Debtor } from 'src/core/entities/debtor.entity';
import { PhoneNumber } from 'src/core/entities/phone_number.entity';
import { ImagesOfDebtor } from 'src/core/entities/images_of_debtor.entity';
import { PhoneNumbersService } from '../phone_numbers/phone_numbers.service';
import { Store } from 'src/core/entities/store.entity';
import { FileModule } from '../file/file.module';

@Module({
  imports: [TypeOrmModule.forFeature([Debtor, PhoneNumber, ImagesOfDebtor, Store]), FileModule],
  controllers: [DebtorController],
  providers: [DebtorService, PhoneNumbersService],
  exports: [DebtorService],
})
export class DebtorModule {}
