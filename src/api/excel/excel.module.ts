import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ExcelController } from './excel.controller';
import { ExcelService } from './excel.service';
import { Debt } from 'src/core/entities/debt.entity';
import { Store } from 'src/core/entities/store.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Debt,
      Store,
    ]),
  ],
  controllers: [ExcelController],
  providers: [ExcelService],
})
export class ExcelModule {}
