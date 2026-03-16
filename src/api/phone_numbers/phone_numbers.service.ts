import { Injectable } from '@nestjs/common';
import { UpdatePhoneNumberDto } from './dto/update-phone_number.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { PhoneNumber } from 'src/core/entities/phone_number.entity';
import { BaseService } from 'src/infrastructure/lib/baseService';
import { DeepPartial, Repository } from 'typeorm';
import { PhoneNumberDto } from './dto/create-phone_number.dto';

@Injectable()
export class PhoneNumbersService extends BaseService<
  PhoneNumberDto,
  DeepPartial<PhoneNumber>
> {
  constructor(
    @InjectRepository(PhoneNumber)
    private readonly phoneNumberRepository: Repository<PhoneNumber>,
  ) {
    super(phoneNumberRepository);
  }
}
