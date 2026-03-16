import { Controller, Get, Param } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LastActivity } from 'src/core/entities/last-activity.entity';

@Controller('activity')
export class ActivityController {
  constructor(
    @InjectRepository(LastActivity)
    private readonly activityRepo: Repository<LastActivity>,
  ) {}

  // 🔹 Bitta store uchun barcha activity tarixi
  @Get(':storeId')
  async getStoreActivities(@Param('storeId') storeId: string) {
    return this.activityRepo.find({
      where: { storeId },
      order: { requestedAt: 'DESC' },
    });
  }

  // 🔹 Hamma storelar uchun barcha activity tarixi
  @Get()
  async getAllStoreActivities() {
    return this.activityRepo.find({
      order: { requestedAt: 'DESC' },
    });
  }
}