import { PartialType } from '@nestjs/swagger';
import { PhoneNumberDto } from './create-phone_number.dto';

export class UpdatePhoneNumberDto extends PartialType(PhoneNumberDto) {}
