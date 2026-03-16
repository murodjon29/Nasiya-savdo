import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { ImagesOfDebtorsService } from './images_of_debtors.service';
import { CreateImagesOfDebtorDto } from './dto/create-images_of_debtor.dto';
import { UpdateImagesOfDebtorDto } from './dto/update-images_of_debtor.dto';

@Controller('images-of-debtors')
export class ImagesOfDebtorsController {
  constructor(private readonly imagesOfDebtorsService: ImagesOfDebtorsService) {}

  @Post()
  create(@Body() createImagesOfDebtorDto: CreateImagesOfDebtorDto) {
    return this.imagesOfDebtorsService.create(createImagesOfDebtorDto);
  }

  @Get()
  findAll() {
    return this.imagesOfDebtorsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.imagesOfDebtorsService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateImagesOfDebtorDto: UpdateImagesOfDebtorDto) {
    return this.imagesOfDebtorsService.update(+id, updateImagesOfDebtorDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.imagesOfDebtorsService.remove(+id);
  }
}
