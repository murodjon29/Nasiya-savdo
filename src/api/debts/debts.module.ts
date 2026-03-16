import { Module } from '@nestjs/common';
import { DebtsService } from './debts.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Debt } from 'src/core/entities/debt.entity';
import { Debtor } from 'src/core/entities/debtor.entity';
import { FileModule } from '../file/file.module';
import { DebtController } from './debts.controller';
import { Store } from 'src/core/entities/store.entity';
import { ImagesOfDebt } from 'src/core/entities/images_of_debt.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Debt, Debtor, Store, ImagesOfDebt]), FileModule],
  controllers: [DebtController],
  providers: [DebtsService],
})
export class DebtsModule {}
