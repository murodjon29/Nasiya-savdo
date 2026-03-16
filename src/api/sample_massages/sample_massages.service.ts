import { Injectable, NotFoundException } from '@nestjs/common';
import { Repository, DeepPartial, FindManyOptions } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { SampleMassage } from 'src/core/entities/sample_massage.entity';
import { CreateSampleMessagesDto } from './dto/create-sample_massage.dto';
import { UpdateSampleMassageDto } from './dto/update-sample_massage.dto';

@Injectable()
export class SampleMassagesService {
  constructor(
    @InjectRepository(SampleMassage)
    private readonly sampleMassageRepository: Repository<SampleMassage>,
  ) {}

  // Create
  async create(dto: CreateSampleMessagesDto) {
    if (!dto.store) {
      throw new NotFoundException('Store ID is required');
    }

    const newSample = this.sampleMassageRepository.create({
      sample_massage: dto.sample,
      store: { id: dto.store },
    });

    await this.sampleMassageRepository.save(newSample);

    return {
      status_code: 200,
      message: 'Sample message created successfully',
      data: newSample,
    };
  }

  // Find all
  async findAll(options?: FindManyOptions<SampleMassage>) {
    const all = await this.sampleMassageRepository.find(options);
    return {
      status_code: 200,
      message: 'success',
      data: all,
    };
  }

  // Find one by ID
  async findOneById(id: number, options?: FindManyOptions<SampleMassage>) {
    const sample = await this.sampleMassageRepository.findOne({
      where: { id },
      ...options,
    });
    if (!sample) throw new NotFoundException('Sample message not found');
    return {
      status_code: 200,
      message: 'success',
      data: sample,
    };
  }

  // Update
  async update(id: number, dto: UpdateSampleMassageDto) {
    const sample = await this.sampleMassageRepository.findOneBy({ id });
    if (!sample) throw new NotFoundException('Sample message not found');

    if (dto.sample) sample.sample_massage = dto.sample;

    await this.sampleMassageRepository.save(sample);

    return {
      status_code: 200,
      message: 'Sample message updated successfully',
      data: sample,
    };
  }

  // Delete
  async delete(id: number) {
    const sample = await this.sampleMassageRepository.findOneBy({ id });
    if (!sample) throw new NotFoundException('Sample message not found');

    await this.sampleMassageRepository.remove(sample);

    return {
      status_code: 200,
      message: 'Sample message deleted successfully',
    };
  }
}
