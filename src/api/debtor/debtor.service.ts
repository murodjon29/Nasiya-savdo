import {
  BadGatewayException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindManyOptions, DeepPartial, ILike } from 'typeorm';

import { Debtor } from 'src/core/entities/debtor.entity';
import { PhoneNumber } from 'src/core/entities/phone_number.entity';
import { ImagesOfDebtor } from 'src/core/entities/images_of_debtor.entity';
import { CreateDebtorDto } from './dto/create-debtor.dto';
import { UpdateDebtorDto } from './dto/update-debtor.dto';
import { IFindOptions } from 'src/infrastructure/lib/baseService/interface';
import { ESearchBy } from 'src/common/enum';
import { Store } from 'src/core/entities/store.entity';
import { FileService } from '../file/file.service';

@Injectable()
export class DebtorService {
  constructor(
    @InjectRepository(Debtor)
    private readonly debtorRepository: Repository<Debtor>,

    @InjectRepository(PhoneNumber)
    private readonly phoneNumberRepository: Repository<PhoneNumber>,

    @InjectRepository(ImagesOfDebtor)
    private readonly imagesOfDebtorRepository: Repository<ImagesOfDebtor>,

    @InjectRepository(Store)
    private readonly storeRepository: Repository<Store>,

    private readonly fileService: FileService,
  ) {}

  // ===============================
  //  CREATE
  // ===============================
  async create(
    dto: CreateDebtorDto,
    store_id: number,
    files: Express.Multer.File[],
  ) {
    const queryRunner =
      this.debtorRepository.manager.connection.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const { phone_numbers, ...rest } = dto;

      const store = await this.storeRepository.findOne({
        where: { id: store_id },
      });
      if (!store) throw new NotFoundException('Store not found');

      // 1. Debtor yaratish
      const newDebtor = this.debtorRepository.create({
        full_name: rest.full_name,
        address: rest.address,
        description: rest.description,
        store,
      });
      await queryRunner.manager.save(newDebtor);

      // 2. Telefon raqamlar
      for (const phone of phone_numbers) {
        // if (
        //   await this.phoneNumberRepository.findOne({
        //     where: { phone_number: phone },
        //   })
        // )
        //   throw new ConflictException('Phone number already exists');
        const newPhone = this.phoneNumberRepository.create({
          debtor: newDebtor,
          phone_number: phone,
        });
        await queryRunner.manager.save(newPhone);
      }

      // 3. Rasmlar
      if (files?.length > 0) {
        for (const file of files) {
          const url = await this.fileService.createFile(file);
          const newImage = this.imagesOfDebtorRepository.create({
            debtor: newDebtor,
            image: url,
          });
          await queryRunner.manager.save(newImage);
        }
      }

      await queryRunner.commitTransaction();

      const debtor = await this.debtorRepository.findOne({
        where: { id: newDebtor.id },
        relations: ['phone_numbers', 'images', 'debts', 'debts.images'],
      });

      return {
        status_code: 201,
        message: 'success',
        data: { ...debtor, totalDebtSum: 0 },
      };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new BadGatewayException(error.message);
    } finally {
      await queryRunner.release();
    }
  }

  // ===============================
  //  FIND ALL
  // ===============================
  async findAll(options?: IFindOptions<DeepPartial<Debtor>>) {
    const all = await this.debtorRepository.find(
      options as FindManyOptions<Debtor>,
    );

    const mapped = all.map((debtor) => {
      const totalDebtSum =
        debtor.debts?.reduce(
          (acc, debt) =>
            acc +
            (typeof debt.total_amount === 'string'
              ? parseFloat(debt.total_amount)
              : debt.total_amount),
          0,
        ) ?? 0;

      return { ...debtor, totalDebtSum };
    });

    return { status_code: 200, message: 'success', data: mapped };
  }

  // ===============================
  //  FIND ONE
  // ===============================
  async findOne(id: number, options?: IFindOptions<DeepPartial<Debtor>>) {
    const debtor = await this.debtorRepository.findOne({
      where: {
        id,
        ...(options?.where && { store: (options.where as any).store }),
      },
      relations: ['phone_numbers', 'images', 'debts', 'debts.images'],
    });

    if (!debtor) throw new NotFoundException('Debtor not found');

    const totalDebtSum = debtor.debts?.reduce(
      (acc, debt) =>
        acc +
        (typeof debt.total_amount === 'string'
          ? parseFloat(debt.total_amount)
          : debt.total_amount),
      0,
    );

    return {
      status_code: 200,
      message: 'success',
      data: { ...debtor, totalDebtSum },
    };
  }

  async searchDebtor(storeId: number, query: any) {
    let { search_by, search, order_by = 'ASC', take = 10, skip = 0 } = query;

    // =====================
    // order_by faqat ASC yoki DESC bo‘lishi kerak
    // =====================
    order_by = order_by?.toUpperCase();
    if (order_by !== 'ASC' && order_by !== 'DESC') {
      order_by = 'ASC';
    }

    // =====================
    // Agar search_by berilmagan bo'lsa, avtomatik aniqlash
    // =====================
    if (!search_by) {
      // Agar faqat raqamlardan iborat bo'lsa, PHONE_NUMBER, aks holda FULL_NAME
      search_by = /^\+?\d+$/.test(search)
        ? ESearchBy.PHONE_NUMBER
        : ESearchBy.FULL_NAME;
    }

    // =====================
    // FULL_NAME bo‘yicha qidiruv
    // =====================
    if (search_by === ESearchBy.FULL_NAME) {
      const debtors = await this.debtorRepository.find({
        where: { store: { id: storeId }, full_name: ILike(`%${search}%`) },
        order: { full_name: order_by as 'ASC' | 'DESC' },
        take,
        skip,
        relations: ['phone_numbers', 'images', 'debts', 'debts.images'],
      });

      const mapped = debtors.map((debtor) => {
        const totalDebtSum =
          debtor.debts?.reduce(
            (acc, debt) =>
              acc +
              (typeof debt.total_amount === 'string'
                ? parseFloat(debt.total_amount)
                : debt.total_amount),
            0,
          ) ?? 0;

        return { ...debtor, totalDebtSum };
      });

      return { status_code: 200, message: 'success', data: mapped };
    }

    // =====================
    // PHONE_NUMBER bo‘yicha qidiruv
    // =====================
    if (search_by === ESearchBy.PHONE_NUMBER) {
      const debtors = await this.debtorRepository
        .createQueryBuilder('debtor')
        .leftJoinAndSelect('debtor.phone_numbers', 'phone_numbers_of_debtor')
        .leftJoinAndSelect('debtor.images', 'images')
        .leftJoinAndSelect('debtor.debts', 'debts')
        .leftJoinAndSelect('debts.images', 'debt_images')
        .where('debtor.store = :store', { store: storeId })
        .andWhere('phone_numbers_of_debtor.phone_number LIKE :search', {
          search: `%${search}%`,
        })
        .orderBy(
          'phone_numbers_of_debtor.phone_number',
          order_by as 'ASC' | 'DESC',
        )
        .skip(skip)
        .take(take)
        .getMany();

      const mapped = debtors.map((debtor) => {
        const totalDebtSum =
          debtor.debts?.reduce(
            (acc, debt) =>
              acc +
              (typeof debt.total_amount === 'string'
                ? parseFloat(debt.total_amount)
                : debt.total_amount),
            0,
          ) ?? 0;

        return { ...debtor, totalDebtSum };
      });

      return { status_code: 200, message: 'success', data: mapped };
    }

    throw new NotFoundException('search_by noto‘g‘ri berilgan');
  }
  // ===============================
  //  UPDATE
  // ===============================
  async update(id: number, dto: UpdateDebtorDto, files: Express.Multer.File[]) {
    const queryRunner =
      this.debtorRepository.manager.connection.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const debtor = await queryRunner.manager.findOne(Debtor, {
        where: { id },
      });
      if (!debtor) throw new NotFoundException('Debtor not found');

      const { phone_numbers, ...rest } = dto;

      // ✅ Telefon raqamlarni yangilash
      if (phone_numbers && phone_numbers.length > 0) {
        // Avvalgi phone_numbersni o‘chirish
        await queryRunner.manager.delete(PhoneNumber, { debtor: debtor.id });

        // Yangi phone_numbers qo‘shish
        for (const phone of phone_numbers) {
          const newPhone = this.phoneNumberRepository.create({
            debtor,
            phone_number: phone,
          });
          await queryRunner.manager.save(newPhone);
        }
      }

      // ✅ Rasmlarni yangilash
      if (files?.length > 0) {
        // Avvalgi rasmlarni o‘chirish
        await queryRunner.manager.delete(ImagesOfDebtor, { debtor: debtor.id });

        // Yangi rasmlarni qo‘shish
        for (const file of files) {
          const url = await this.fileService.createFile(file);
          const newImage = this.imagesOfDebtorRepository.create({
            debtor,
            image: url,
          });
          await queryRunner.manager.save(newImage);
        }
      }

      // ✅ Debtor ma’lumotlarini yangilash
      await queryRunner.manager.update(
        Debtor,
        { id },
        {
          full_name: rest.full_name,
          address: rest.address,
          description: rest.description,
        },
      );

      await queryRunner.commitTransaction();

      const updated = await this.debtorRepository.findOne({
        where: { id },
        relations: ['phone_numbers', 'images', 'debts', 'debts.images'],
      });
      if (!updated) throw new NotFoundException('Debtor not found');

      const totalDebtSum = updated.debts?.reduce(
        (acc, debt) =>
          acc +
          (typeof debt.total_amount === 'string'
            ? parseFloat(debt.total_amount)
            : debt.total_amount),
        0,
      );

      return {
        status_code: 200,
        message: 'success',
        data: { ...updated, totalDebtSum },
      };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new BadGatewayException(error.message);
    } finally {
      await queryRunner.release();
    }
  }

  // ===============================
  //  DELETE
  // ===============================
  async delete(id: number) {
    const queryRunner =
      this.debtorRepository.manager.connection.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const debtor = await queryRunner.manager.findOne(Debtor, {
        where: { id },
        relations: ['images', 'phone_numbers'],
      });

      if (!debtor) {
        return { status_code: 404, message: 'Debtor not found', data: {} };
      }

      // 1. Rasmlarni serverdan o‘chirish va DB recordlarini o‘chirish
      if (debtor.images?.length > 0) {
        for (const img of debtor.images) {
          await this.fileService.deleteFile(img.image);
          await queryRunner.manager.delete(ImagesOfDebtor, img.id);
        }
      }

      // 2. Telefon raqamlarni o‘chirish
      if (debtor.phone_numbers?.length > 0) {
        for (const phone of debtor.phone_numbers) {
          await queryRunner.manager.delete(PhoneNumber, phone.id);
        }
      }

      // 3. Debtorni o‘chirish
      await queryRunner.manager.delete(Debtor, id);

      await queryRunner.commitTransaction();

      return {
        status_code: 200,
        message: 'Debtor deleted successfully',
        data: {},
      };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new BadGatewayException(error.message);
    } finally {
      await queryRunner.release();
    }
  }
}
