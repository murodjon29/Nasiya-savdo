import { Module } from '@nestjs/common';
import { ImagesOfDebtsService } from './images_of_debts.service';
import { ImagesOfDebtsController } from './images_of_debts.controller';

@Module({
  controllers: [ImagesOfDebtsController],
  providers: [ImagesOfDebtsService],
})
export class ImagesOfDebtsModule {}
