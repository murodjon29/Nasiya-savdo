import { Injectable } from '@nestjs/common';
import { CreateImagesOfDebtorDto } from './dto/create-images_of_debtor.dto';
import { UpdateImagesOfDebtorDto } from './dto/update-images_of_debtor.dto';

@Injectable()
export class ImagesOfDebtorsService {
  create(createImagesOfDebtorDto: CreateImagesOfDebtorDto) {
    return 'This action adds a new imagesOfDebtor';
  }

  findAll() {
    return `This action returns all imagesOfDebtors`;
  }

  findOne(id: number) {
    return `This action returns a #${id} imagesOfDebtor`;
  }

  update(id: number, updateImagesOfDebtorDto: UpdateImagesOfDebtorDto) {
    return `This action updates a #${id} imagesOfDebtor`;
  }

  remove(id: number) {
    return `This action removes a #${id} imagesOfDebtor`;
  }
}
