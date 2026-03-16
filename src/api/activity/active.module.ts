import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LastActivity } from 'src/core/entities/last-activity.entity';
import { ActivityController } from './active.controller';

@Module({
  imports: [TypeOrmModule.forFeature([LastActivity])],
  controllers: [ActivityController],
})
export class ActivityModule {}