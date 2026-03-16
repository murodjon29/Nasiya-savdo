import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateLikeDto } from './dto/create-like.dto';
import { UpdateLikeDto } from './dto/update-like.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Likes } from 'src/core/entities/like.entity';
import { DeepPartial, Repository } from 'typeorm';
import { BaseService } from 'src/infrastructure/lib/baseService';
import { DebtorService } from '../debtor/debtor.service';
import { StoreService } from '../store/store.service';

@Injectable()
export class LikesService extends BaseService<
  CreateLikeDto,
  DeepPartial<Likes>
> {
  constructor(
    @InjectRepository(Likes)
    private readonly likesRepository: Repository<Likes>,
    private readonly debtorService: DebtorService,
    private readonly storeService: StoreService,
  ) {
    super(likesRepository);
  }

  async createNewLike(createLikeDto: CreateLikeDto) {
    try {
      await this.debtorService.findOne(createLikeDto.debtor);
      await this.storeService.findOne(createLikeDto.store);
      let created_data = this.likesRepository.create({
        debtor: { id: createLikeDto.debtor },
        store: { id: createLikeDto.store },
      }) as Likes;
      created_data = await this.likesRepository.save(created_data);
      return { status_code: 201, message: 'success', data: created_data };
    } catch (error) {
      throw new BadRequestException(`Create new like error: ${error.message}`);
    }
  }
}
