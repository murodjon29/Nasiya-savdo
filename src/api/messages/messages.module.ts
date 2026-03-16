import { Module } from '@nestjs/common';
import { MessagesService } from './messages.service';
import { MessagesController } from './messages.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Message } from 'src/core/entities/message.entity';
import { Store } from 'src/core/entities/store.entity';
import { Debtor } from 'src/core/entities/debtor.entity';
import { PhoneNumber } from 'src/core/entities/phone_number.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Message, Store, Debtor, PhoneNumber])],
  controllers: [MessagesController],
  providers: [MessagesService],
})
export class MessagesModule {}
