import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, Repository } from 'typeorm';
import { Cron } from '@nestjs/schedule';
import { CreateMessageDto } from './dto/create-message.dto';
import { Message } from 'src/core/entities/message.entity';
import { Store } from 'src/core/entities/store.entity';
import { Debtor } from 'src/core/entities/debtor.entity';
import { PhoneNumber } from 'src/core/entities/phone_number.entity';
import { BaseService } from 'src/infrastructure/lib/baseService';

@Injectable()
export class MessagesService extends BaseService<
  CreateMessageDto,
  DeepPartial<Message>
> {
  constructor(
    @InjectRepository(Message)
    private readonly messageRepository: Repository<Message>,
    @InjectRepository(Store)
    private readonly storeRepository: Repository<Store>,
    @InjectRepository(Debtor)
    private readonly debtorRepository: Repository<Debtor>,
    @InjectRepository(PhoneNumber)
    private readonly phoneNumberRepository: Repository<PhoneNumber>,
  ) {
    super(messageRepository);
  }

  // Cron job: Har kuni soat 20:00 da ishlaydi
  @Cron('0 20 * * *', {
    timeZone: 'Asia/Tashkent',
  })
  sendMessage() {
    console.log('Cron ishladi: Xabarlar yuboriladi');
    // TODO: SMS yoki email yuborish logikasi
  }

  // Yangi xabar yaratish
  async create(createMessageDto: CreateMessageDto) {
    const debtor = await this.debtorRepository.findOneBy({
      id: createMessageDto.debtor_id,
    });
    if (!debtor) throw new NotFoundException('Debtor not found');

    const store = await this.storeRepository.findOneBy({
      id: createMessageDto.store_id,
    });
    if (!store) throw new NotFoundException('Store not found');

    const phoneNumber = await this.phoneNumberRepository.findOneBy({
      phone_number: createMessageDto.phone_number,
    });
    if (!phoneNumber) throw new NotFoundException('Phone number not found');

    const newMessage = this.messageRepository.create({
      ...createMessageDto,
      debtor,
      store,
    });

    await this.messageRepository.save(newMessage);

    const message = await this.messageRepository.findOne({
      where: { id: newMessage.id },
      relations: ['debtor', 'debtor.phone_numbers', 'store'],
    });

    if (!message) throw new NotFoundException('Message not found');

    return {
      status_code: 200,
      message: 'success',
      data: message,
    };
  }

  // Debtorning barcha xabarlarini olish
  async debtorMessages(debtorId: number) {
    const messages = await this.messageRepository.find({
      where: { debtor: { id: debtorId } },
      relations: ['debtor', 'debtor.phone_numbers', 'store'],
    });

    return {
      status_code: 200,
      message: 'success',
      data: messages,
    };
  }

  // Store uchun oxirgi xabarlarni olish
  async chats(storeId: number) {
    try {
      const messages = await this.messageRepository
        .createQueryBuilder('message')
        .innerJoin(
          (qb) => {
            return qb
              .select('MAX(sub.created_at)', 'max_created_at')
              .addSelect('sub."debtorId"', 'debtorId') // bu yerda debtorId bo'lishi kerak
              .from(Message, 'sub')
              .where('sub.storeId = :storeId', { storeId })
              .groupBy('sub."debtorId"'); // ham shunday
          },
          'latest',
          'latest."debtorId" = message."debtorId" AND latest.max_created_at = message.created_at',
        )
        .leftJoinAndSelect('message.debtor', 'debtor')
        .leftJoinAndSelect('debtor.phone_numbers', 'phone_numbers')
        .leftJoinAndSelect('message.store', 'store')
        .orderBy('message.created_at', 'DESC')
        .getMany();

      return {
        status_code: 200,
        message: 'success',
        data: messages,
      };
    } catch (error) {
      console.error('Chats fetch error:', error);
      throw new NotFoundException('Error fetching chats');
    }
  }
}
