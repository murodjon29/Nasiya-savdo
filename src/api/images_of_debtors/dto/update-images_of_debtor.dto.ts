import { PartialType } from '@nestjs/swagger';
import { CreateImagesOfDebtorDto } from './create-images_of_debtor.dto';

export class UpdateImagesOfDebtorDto extends PartialType(CreateImagesOfDebtorDto) {}
