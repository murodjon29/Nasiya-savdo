import { Module } from '@nestjs/common';
import { SampleMassagesService } from './sample_massages.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SampleMassage } from 'src/core/entities/sample_massage.entity';
import { SampleMessagesController } from './sample_massages.controller';

@Module({
  imports: [TypeOrmModule.forFeature([SampleMassage])],
  controllers: [SampleMessagesController],
  providers: [SampleMassagesService],
})
export class SampleMassagesModule {}
