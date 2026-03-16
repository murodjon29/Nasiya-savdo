import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateStoreDto } from './dto/create-store.dto';
import { UpdateStoreDto } from './dto/update-store.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Store } from 'src/core/entities/store.entity';
import { Repository } from 'typeorm';
import { Debtor } from 'src/core/entities/debtor.entity';
import { Debt } from 'src/core/entities/debt.entity';
import { BcryptManage } from 'src/infrastructure/lib/bcrypt';
import { FileService } from '../file/file.service';

function toBoolean(value: any): boolean {
  if (typeof value === 'string') {
    return value.toLowerCase() === 'true';
  }
  return Boolean(value);
}

@Injectable()
export class StoreService {
  constructor(
    @InjectRepository(Store)
    private readonly storeRepository: Repository<Store>,

    @InjectRepository(Debtor)
    private readonly debtorRepository: Repository<Debtor>,

    @InjectRepository(Debt)
    private readonly debtRepository: Repository<Debt>,

    private readonly bcryptManage: BcryptManage,
    private readonly fileService: FileService,
  ) {}

  // ================= CREATE STORE =================
  async create(createStoreDto: CreateStoreDto, file?: Express.Multer.File) {
    const emailExists = await this.storeRepository.findOneBy({
      email: createStoreDto.email,
    });
    if (emailExists) throw new BadRequestException('Email already exists');

    const loginExists = await this.storeRepository.findOneBy({
      login: createStoreDto.login,
    });
    if (loginExists) throw new BadRequestException('Login already exists');

    const phoneExists = await this.storeRepository.findOneBy({
      phone_number: createStoreDto.phone_number,
    });
    if (phoneExists)
      throw new BadRequestException('Phone number already exists');

    createStoreDto.password = await this.bcryptManage.createBcryptPassword(
      createStoreDto.password,
    );

    let file_url;
    if (file) file_url = await this.fileService.createFile(file);

    const store = this.storeRepository.create({
      ...createStoreDto,
      image: file_url,
      is_active: true,
    });

    await this.storeRepository.save(store);

    return { status_code: 201, message: 'success', data: store };
  }

  // ================= GET STORE DEBTS BY DATE RANGE =================
  // async findStoreByDate(id: number, data: { start: Date; end: Date }) {
  //   if (!data?.start || !data?.end)
  //     throw new BadRequestException('Invalid date format');

  //   const totalDebtSum = await this.debtRepository
  //     .createQueryBuilder('debt')
  //     .leftJoin('debt.debtor', 'debtor')
  //     .leftJoin('debtor.store', 'store')
  //     .select([
  //       'debt.total_deb_sum AS total_deb_sum',
  //       'debt.total_month AS total_month',
  //     ])
  //     .where('store.id = :id', { id })
  //     .andWhere('debt.next_payment_date >= :start', { start: data.start })
  //     .andWhere('debt.next_payment_date <= :end', { end: data.end })
  //     .getRawMany();

  //   if (!totalDebtSum.length) {
  //     return { status_code: 200, message: 'success', data: 0 };
  //   }

  //   const totalOneMonthDebt = totalDebtSum.reduce((sum, debt) => {
  //     return sum + debt.total_deb_sum / debt.total_month;
  //   }, 0);

  //   return {
  //     status_code: 200,
  //     message: 'success',
  //     data: totalOneMonthDebt.toFixed(2),
  //   };
  // }

  // // ================= PAYMENT DAYS =================
  // async paymentDays(id: number) {
  //   const dates = await this.debtRepository
  //     .createQueryBuilder('debt')
  //     .leftJoin('debt.debtor', 'debtor')
  //     .leftJoin('debtor.store', 'store')
  //     .select('debt.next_payment_date', 'next_payment_date')
  //     .where('store.id = :id', { id })
  //     .andWhere('debt.debt_status = :status', { status: 'ACTIVE' })
  //     .getRawMany();

  //   const result = dates.map(
  //     (d) => d.next_payment_date.toISOString().split('T')[0],
  //   );

  //   return { status_code: 200, message: 'success', data: result };
  // }

  // ================= PAYMENT DAYS =================
  async paymentDays(id: number) {
    const dates = await this.storeRepository
      .createQueryBuilder('store')
      .leftJoin('store.debtors', 'debtor')
      .leftJoin('debtor.debts', 'debt')
      .select('DISTINCT DATE(debt.next_payment_date)', 'date')
      .where('store.id = :id', { id })
      .andWhere('debt.debt_status = :status', { status: 'active' })
      .orderBy('date', 'ASC')
      .getRawMany();

    return {
      status_code: 200,
      message: 'success',
      data: dates.map((d) => d.date),
    };
  }

  // ================= GET STORE DEBTS BY DATE RANGE =================
  async findStoreByDate(id: number, data: { start: Date; end: Date }) {
    if (!data?.start || !data?.end) {
      throw new BadRequestException('Invalid date format');
    }

    const totalDebtSum = await this.storeRepository
      .createQueryBuilder('store')
      .leftJoin('store.debtors', 'debtor')
      .leftJoin('debtor.debts', 'debt')
      .select([
        'debt.total_amount AS total_amount',
        'debt.total_month AS total_month',
      ])
      .where('store.id = :id', { id })
      .andWhere('debt.next_payment_date BETWEEN :start AND :end', {
        start: data.start,
        end: data.end,
      })
      .getRawMany();

    if (!totalDebtSum.length) {
      return { status_code: 200, message: 'success', data: 0 };
    }

    const totalOneMonthDebt = totalDebtSum.reduce(
      (sum, d) => sum + d.total_amount / d.total_month,
      0,
    );

    return {
      status_code: 200,
      message: 'success',
      data: Number(totalOneMonthDebt.toFixed(2)),
    };
  }

  // ================= GET ONE DAY DEBTS =================
  async findStoreByDateOne(id: number, date: Date) {
    if (!date) throw new BadRequestException('Date is required');

    const totalDebSum = await this.storeRepository
      .createQueryBuilder('store')
      .leftJoin('store.debtors', 'debtor')
      .leftJoin('debtor.debts', 'debt')
      .select(['debt.total_amount', 'debt.total_month', 'debtor.full_name'])
      .where('store.id = :id', { id })
      .andWhere('DATE(debt.next_payment_date) = DATE(:date)', { date })
      .getRawMany();

    if (!totalDebSum.length) {
      return {
        status_code: 200,
        message: 'success',
        total_day_debt: 0,
        data: [],
      };
    }

    const totalDebtOneDay = totalDebSum.reduce((sum, debt) => {
      return sum + debt.total_deb_sum / debt.total_month;
    }, 0);

    return {
      status_code: 200,
      message: 'success',
      total_day_debt: totalDebtOneDay.toFixed(2),
      data: totalDebSum,
    };
  }

  // ================= GET ALL STORES =================
  async findAll() {
    const stores = await this.storeRepository.find({
      relations: ['payments', 'debtors', 'debtors.debts', 'payments.debt'],
    });
    if (!stores.length) throw new NotFoundException('Stores not found');
    return { status_code: 200, message: 'success', data: stores };
  }

  // ================= GET STORE BY ID =================
  async findOne(id: number) {
    const store = await this.storeRepository.findOne({ where: { id } });
    if (!store) throw new NotFoundException(`Store with id ${id} not found`);
    return { status_code: 200, message: 'success', data: store };
  }

  // ================= STORE STATISTICS =================
  async storeStatistics(id: number) {
    // Total debt
    const totalDebt = await this.debtRepository
      .createQueryBuilder('debt')
      .leftJoin('debt.debtor', 'debtor')
      .where('debtor.store_id = :id', { id })
      .select('COALESCE(SUM(debt.total_amount), 0)', 'total')
      .getRawOne();

    // Debtor count
    const debtorCount = await this.debtorRepository.count({
      where: { store: { id } },
    });

    // Late debts count (payment_date > payment_day)
    const lateDebtsCount = await this.debtRepository
      .createQueryBuilder('debt')
      .leftJoin('debt.debtor', 'debtor')
      .leftJoin('debt.payments', 'payment')
      .where('debtor.store_id = :id', { id })
      .andWhere(
        `
      payment.payment_date >
      MAKE_DATE(EXTRACT(YEAR FROM payment.payment_date)::int,
                EXTRACT(MONTH FROM payment.payment_date)::int,
                debt.payment_day)
    `,
      )
      .getCount();

    // Late payment date (oxirgi kechiktirilgan to‘lov sanasi)
    const latePayment = await this.debtRepository
      .createQueryBuilder('debt')
      .leftJoin('debt.debtor', 'debtor')
      .leftJoin('debt.payments', 'payment')
      .where('debtor.store_id = :id', { id })
      .andWhere(
        `
      payment.payment_date >
      MAKE_DATE(EXTRACT(YEAR FROM payment.payment_date)::int,
                EXTRACT(MONTH FROM payment.payment_date)::int,
                debt.payment_day)
    `,
      )
      .orderBy('payment.payment_date', 'DESC')
      .select('payment.payment_date', 'late_date')
      .getRawOne();

    // Store image
    const image = await this.storeRepository
      .createQueryBuilder('store')
      .select('store.image', 'image')
      .where('store.id = :id', { id })
      .getRawOne();

    return {
      status_code: 200,
      message: 'success',
      data: {
        total_debt: Number(totalDebt?.total) || 0,
        debtor_count: debtorCount || 0,
        lateDebtsCount: lateDebtsCount || 0,
        late_payment_date: latePayment?.late_date || null,
        image: image?.image || null,
      },
    };
  }

  async findByLogin(login: string) {
    const store = await this.storeRepository.findOne({ where: { login } });
    if (!store) throw new BadRequestException('login or password not found!');
    return { status_code: 200, message: 'success', data: store };
  }

  // ================= UPDATE STORE =================
  async update(
    id: number,
    updateStoreDto: UpdateStoreDto,
    file?: Express.Multer.File,
  ) {
    const store = await this.storeRepository.findOne({ where: { id } });
    if (!store) throw new NotFoundException(`Store with id ${id} not found`);

    // Email unique
    if (updateStoreDto.email) {
      const existed = await this.storeRepository.findOne({
        where: { email: updateStoreDto.email },
      });
      if (existed)
        throw new BadRequestException('Store with this email already exists');
    }

    if (updateStoreDto.login) {
      const existed = await this.storeRepository.findOne({
        where: { login: updateStoreDto.login },
      });
      if (existed)
        throw new BadRequestException('Store with this login already exists');
    }

    // Phone unique
    if (updateStoreDto.phone_number) {
      const existed = await this.storeRepository.findOne({
        where: { phone_number: updateStoreDto.phone_number },
      });
      if (existed)
        throw new BadRequestException(
          'Store with this phone number already exists',
        );
    }

    // Password hash
    if (updateStoreDto.password) {
      updateStoreDto.password = await this.bcryptManage.createBcryptPassword(
        updateStoreDto.password,
      );
    }
    // Image update
    if (file) {
      if (store.image && (await this.fileService.existFile(store.image))) {
        await this.fileService.deleteFile(store.image);
      }
      store.image = await this.fileService.createFile(file);
    }
    // is_active va is_blocked ni faqat undefined bo'lmasa yangilaymiz
    if (updateStoreDto.is_active !== undefined) {
      updateStoreDto.is_active
        ? (updateStoreDto.is_active = true)
        : (updateStoreDto.is_active = false);
      store.is_active = toBoolean(updateStoreDto.is_active);
    }

    if (updateStoreDto.is_blocked !== undefined) {
      updateStoreDto.is_blocked
        ? await this.storeRepository.update(id, { is_blocked: true })
        : await this.storeRepository.update(id, { is_blocked: false });
      store.is_blocked = toBoolean(updateStoreDto.is_blocked);
    }

    // Qolgan maydonlarni yangilash (image, password tashqari)
    const { is_active, is_blocked, ...rest } = updateStoreDto;
    Object.assign(store, { is_active, is_blocked, ...rest });

    await this.storeRepository.save(store);

    return {
      status_code: 200,
      message: 'success',
      data: store,
    };
  }

  // ================= DELETE STORE =================
  async remove(id: number) {
    const store = await this.storeRepository.findOne({ where: { id } });
    if (!store) throw new NotFoundException(`Store with id ${id} not found`);

    if (store.image && (await this.fileService.existFile(store.image))) {
      await this.fileService.deleteFile(store.image);
    }

    const deleted = await this.storeRepository.delete(id);

    return deleted.affected === 1
      ? { status_code: 200, message: 'success', data: {} }
      : { status_code: 500, message: 'Error deleting store', data: {} };
  }
}
