import { PartialType } from '@nestjs/swagger';
import { CreateImagesOfDebtDto } from './create-images_of_debt.dto';

export class UpdateImagesOfDebtDto extends PartialType(CreateImagesOfDebtDto) {}
