import { Module } from '@nestjs/common';
import { PaymentService } from './payment.service';
import { PaymentController } from './payment.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Payment } from 'src/core/entities/payment.entity';
import { Store } from 'src/core/entities/store.entity';
import { Debt } from 'src/core/entities/debt.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Payment, Debt, Store])],
  controllers: [PaymentController],
  providers: [PaymentService],
})
export class PaymentModule {}
