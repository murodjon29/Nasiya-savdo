import { Module } from '@nestjs/common';
import { AdminService } from './admin.service';
import { AdminController } from './admin.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Admin } from '../../core/entities/admin.entity';
import { BcryptManage } from 'src/infrastructure/lib/bcrypt';
import { Store } from 'src/core/entities/store.entity';
import { Debt } from 'src/core/entities/debt.entity';
import { Debtor } from 'src/core/entities/debtor.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Admin, Store, Debt, Debtor])],
  controllers: [AdminController],
  providers: [AdminService, BcryptManage],
})
export class AdminModule {}
