import { PartialType } from '@nestjs/swagger';
import { CreateSampleMessagesDto } from './create-sample_massage.dto';

export class UpdateSampleMassageDto extends PartialType(CreateSampleMessagesDto) {}
