import { Module } from '@nestjs/common';
import { ImagesOfDebtorsService } from './images_of_debtors.service';
import { ImagesOfDebtorsController } from './images_of_debtors.controller';

@Module({
  controllers: [ImagesOfDebtorsController],
  providers: [ImagesOfDebtorsService],
})
export class ImagesOfDebtorsModule {}
