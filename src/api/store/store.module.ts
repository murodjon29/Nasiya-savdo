import { Module } from '@nestjs/common';
import { StoreService } from './store.service';
import { StoreController } from './store.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Store } from 'src/core/entities/store.entity';
import { Debt } from 'src/core/entities/debt.entity';
import { Debtor } from 'src/core/entities/debtor.entity';
import { BcryptManage } from 'src/infrastructure/lib/bcrypt';
import { ImagesOfDebt } from 'src/core/entities/images_of_debt.entity';
import { Payment } from 'src/core/entities/payment.entity';
import { ImagesOfDebtor } from 'src/core/entities/images_of_debtor.entity';
import { Likes } from 'src/core/entities/like.entity';
import { Message } from 'src/core/entities/message.entity';
import { PhoneNumber } from 'src/core/entities/phone_number.entity';
import { SampleMassage } from 'src/core/entities/sample_massage.entity';
import { FileModule } from '../file/file.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Store,
      Debt,
      Debtor,
      ImagesOfDebt,
      Payment,
      ImagesOfDebtor,
      Likes,
      Message,
      PhoneNumber,
      SampleMassage,
    ]),
    FileModule,
  ],
  controllers: [StoreController],
  providers: [StoreService, BcryptManage],
  exports: [StoreService],
})
export class StoreModule {}
