import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Debt } from 'src/core/entities/debt.entity';
import { Debtor } from 'src/core/entities/debtor.entity';
import { ImagesOfDebt } from 'src/core/entities/images_of_debt.entity';
import { FileService } from '../file/file.service';
import { CreateDebtDto } from './dto/create-debt.dto';
import { UpdateDebtDto } from './dto/update-debt.dto';
import { Store } from 'src/core/entities/store.entity';
import { DebtStatus } from 'src/common/enum';

@Injectable()
export class DebtsService {
  constructor(
    @InjectRepository(Debt)
    private readonly debtRepository: Repository<Debt>,

    @InjectRepository(Debtor)
    private readonly debtorRepository: Repository<Debtor>,

    @InjectRepository(ImagesOfDebt)
    private readonly imagesOfDebtRepository: Repository<ImagesOfDebt>,

    @InjectRepository(Store)
    private readonly storeRepository: Repository<Store>,

    private readonly fileService: FileService,
  ) {}

  // ================= CREATE DEBT =================
  async create(
    createDto: CreateDebtDto,
    files: Express.Multer.File[],
    store_id: number,
    debtor_id: number,
  ) {
    const queryRunner =
      this.debtorRepository.manager.connection.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Debtor va store tekshirish
      const debtor = await queryRunner.manager.findOne(Debtor, {
        where: { id: debtor_id },
      });
      if (!debtor) throw new NotFoundException('Debtor not found');

      const store = await queryRunner.manager.findOne(Store, {
        where: { id: store_id },
      });
      if (!store) throw new NotFoundException('Store not found');

      // Debt yaratish va avtomatik maydonlar hisoblash
      const debt = queryRunner.manager.create(Debt, {
        ...createDto,
        debtor,
        store,
        monthly_amount: createDto.total_amount / createDto.total_month,
        remaining_amount: createDto.total_amount,
        months_paid: 0,
        next_payment_date: this.calculateNextPaymentDate(createDto.payment_day),
      });
      await queryRunner.manager.save(debt);

      // Rasmlarni saqlash
      if (files && files.length > 0) {
        for (const file of files) {
          const url = await this.fileService.createFile(file);
          const img = queryRunner.manager.create(ImagesOfDebt, {
            image: url,
            debt,
          });
          await queryRunner.manager.save(img);
        }
      }

      await queryRunner.commitTransaction();

      const debtWithRelations = await this.debtRepository.findOne({
        where: { id: debt.id },
        relations: ['debtor', 'store', 'images', 'payments'],
      });

      return {
        status_code: 200,
        message: 'Debt created successfully',
        data: debtWithRelations,
      };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new BadRequestException(
        `Error on creating debt: ${error.message || error}`,
      );
    } finally {
      await queryRunner.release();
    }
  }

  // ================= FIND ALL DEBTS =================
  async findAll(storeId: number) {
    // const query = this.debtRepository
    //   .createQueryBuilder('debt')
    //   .leftJoinAndSelect('debt.debtor', 'debtor')
    //   .leftJoinAndSelect('debt.store', 'store')
    //   .leftJoinAndSelect('debt.images', 'images')
    //   .leftJoinAndSelect('debt.payments', 'payments');

    // if (storeId) {
    //   query.where('debt.storeId = :storeId', { storeId });
    // }

    // const debts = await query.getMany();
    const debts = await this.debtRepository.find({
      where: storeId ? { store: { id: storeId } } : {},
      relations: ['debtor', 'store', 'images', 'payments'],
    });
    return { status_code: 200, message: 'success', data: debts };
  }

  // ================= FIND ONE DEBT =================
  async findOne(id: number, storeId?: number) {
    const query = this.debtRepository
      .createQueryBuilder('debt')
      .leftJoinAndSelect('debt.debtor', 'debtor')
      .leftJoinAndSelect('debt.store', 'store')
      .leftJoinAndSelect('debt.images', 'images')
      .leftJoinAndSelect('debt.payments', 'payments')
      .where('debt.id = :id', { id });

    if (storeId) {
      query.andWhere('store.id = :storeId', { storeId });
    }

    const debt = await query.getOne();
    if (!debt) throw new NotFoundException('Debt not found');

    return { status_code: 200, message: 'success', data: debt };
  }

  // ================= UPDATE DEBT =================
  async update(
    id: number,
    updateDebtDto: UpdateDebtDto,
    files: Express.Multer.File[],
  ) {
    const queryRunner =
      this.debtorRepository.manager.connection.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const debt = await queryRunner.manager.findOne(Debt, {
        where: { id },
        relations: ['images', 'debtor', 'store', 'payments'],
      });
      if (!debt) throw new NotFoundException('Debt not found');

      // Agar yangi rasm bo‘lsa, eski rasmlarni o‘chirish
      if (files && files.length > 0) {
        for (const img of debt.images) {
          await this.fileService.deleteFile(img.image);
          await queryRunner.manager.delete(ImagesOfDebt, img.id);
        }
      }

      // Object.assign bilan update
      Object.assign(debt, updateDebtDto);

      // // Agar total_amount yoki total_month o‘zgarsa, monthly_amount va remaining_amount qayta hisoblanadi

      if (updateDebtDto.total_amount || updateDebtDto.total_month) {
        debt.monthly_amount = debt.total_amount / debt.total_month;

        // oldingi to‘lovlarni hisobga olish
        const paid_sum = debt.payments.reduce(
          (sum, p) => sum + Number(p.sum), // stringni numberga aylantirish
          0,
        );

        debt.remaining_amount = debt.total_amount - paid_sum;

        if (debt.remaining_amount <= 0) {
          debt.remaining_amount = 0;
          debt.debt_status = DebtStatus.CLOSED; // qarz yopilgan bo‘lsa CLOSED
        } else {
          debt.debt_status = DebtStatus.ACTIVE; // qarz hali davom etayotgan bo‘lsa ACTIVE
        }
        debt.months_paid = Math.floor(paid_sum / debt.monthly_amount);
      }

      await queryRunner.manager.save(debt);

      // Yangi rasmlarni qo‘shish
      if (files && files.length > 0) {
        for (const file of files) {
          const url = await this.fileService.createFile(file);
          const newImg = queryRunner.manager.create(ImagesOfDebt, {
            image: url,
            debt,
          });
          await queryRunner.manager.save(newImg);
        }
      }

      await queryRunner.commitTransaction();

      const updatedDebt = await this.debtRepository.findOne({
        where: { id: debt.id },
        relations: ['images', 'debtor', 'store', 'payments'],
      });

      return { status_code: 200, message: 'success', data: updatedDebt };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new BadRequestException(
        `Error on updating debt: ${error.message || error}`,
      );
    } finally {
      await queryRunner.release();
    }
  }

  // ================= DELETE DEBT =================
  async remove(id: number) {
    const debt = await this.debtRepository.findOne({
      where: { id },
      relations: ['images'],
    });
    if (!debt) throw new NotFoundException('Debt not found');

    // Rasmlarni o‘chirish
    for (const img of debt.images) {
      await this.fileService.deleteFile(img.image);
    }

    await this.debtRepository.delete(id);

    return { status_code: 200, message: 'Debt deleted successfully' };
  }

  // ================= HELPERS =================
  private calculateNextPaymentDate(payment_day: number): Date {
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();
    let nextDate = new Date(year, month, payment_day);

    if (nextDate <= today) {
      nextDate = new Date(year, month + 1, payment_day);
    }

    return nextDate;
  }
}
