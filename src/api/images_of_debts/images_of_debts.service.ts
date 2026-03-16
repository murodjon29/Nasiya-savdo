import { Injectable } from '@nestjs/common';
import { CreateImagesOfDebtDto } from './dto/create-images_of_debt.dto';
import { UpdateImagesOfDebtDto } from './dto/update-images_of_debt.dto';

@Injectable()
export class ImagesOfDebtsService {
  create(createImagesOfDebtDto: CreateImagesOfDebtDto) {
    return 'This action adds a new imagesOfDebt';
  }

  findAll() {
    return `This action returns all imagesOfDebts`;
  }

  findOne(id: number) {
    return `This action returns a #${id} imagesOfDebt`;
  }

  update(id: number, updateImagesOfDebtDto: UpdateImagesOfDebtDto) {
    return `This action updates a #${id} imagesOfDebt`;
  }

  remove(id: number) {
    return `This action removes a #${id} imagesOfDebt`;
  }
}
