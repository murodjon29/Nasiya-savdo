import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { ImagesOfDebtsService } from './images_of_debts.service';
import { CreateImagesOfDebtDto } from './dto/create-images_of_debt.dto';
import { UpdateImagesOfDebtDto } from './dto/update-images_of_debt.dto';

@Controller('images-of-debts')
export class ImagesOfDebtsController {
  constructor(private readonly imagesOfDebtsService: ImagesOfDebtsService) {}

  @Post()
  create(@Body() createImagesOfDebtDto: CreateImagesOfDebtDto) {
    return this.imagesOfDebtsService.create(createImagesOfDebtDto);
  }

  @Get()
  findAll() {
    return this.imagesOfDebtsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.imagesOfDebtsService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateImagesOfDebtDto: UpdateImagesOfDebtDto) {
    return this.imagesOfDebtsService.update(+id, updateImagesOfDebtDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.imagesOfDebtsService.remove(+id);
  }
}
