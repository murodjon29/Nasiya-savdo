import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DeepPartial } from 'typeorm';
import { addMonths } from 'date-fns';

import { Payment } from 'src/core/entities/payment.entity';
import { Debt } from 'src/core/entities/debt.entity';
import { Store } from 'src/core/entities/store.entity';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { DebtStatus } from 'src/common/enum';
import { BaseService } from 'src/infrastructure/lib/baseService';

@Injectable()
export class PaymentService extends BaseService<
  CreatePaymentDto,
  DeepPartial<Payment>
> {
  constructor(
    @InjectRepository(Payment)
    private readonly paymentRepository: Repository<Payment>,
    @InjectRepository(Debt)
    private readonly debtRepository: Repository<Debt>,
    @InjectRepository(Store)
    private readonly storeRepository: Repository<Store>,
  ) {
    super(paymentRepository);
  }

  // ===================== 1 OYLIK TO‘LOV =====================
  async forMonth(createPaymentDto: CreatePaymentDto, query: any) {
    const queryRunner =
      this.paymentRepository.manager.connection.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const monthCount = +query.monthCount || 1;
      // foydalanuvchi necha oy uchun to‘layotganini olamiz

      const debt = await this.debtRepository.findOne({
        where: { id: createPaymentDto.debtId },
      });
      const store = await this.storeRepository.findOne({
        where: { id: createPaymentDto.storeId },
      });

      if (!debt) throw new NotFoundException('Debt not found');
      if (!store) throw new NotFoundException('Store not found');
      if (debt.debt_status === DebtStatus.CLOSED) {
        throw new BadRequestException('Debt is already closed');
      }

      const monthlyPayment = debt.monthly_amount;
      // qarzdorning har oy to‘lashi kerak bo‘lgan summa
      const totalPayment = monthlyPayment * monthCount;
      // jami to‘lov summasi

      if (createPaymentDto.sum < monthlyPayment) {
        // agar foydalanuvchi kiritgan summa oylikdan kam bo‘lsa xato
        throw new BadRequestException(
          'Payment sum cannot be less than monthly amount',
        );
      }

      debt.remaining_amount -= totalPayment;
      // qarz qoldig‘idan to‘lovni ayiramiz
      debt.months_paid += monthCount;
      // to‘langan oylar sonini qo‘shamiz
      debt.next_payment_date = addMonths(
        new Date(debt.next_payment_date),
        monthCount,
      );
      // keyingi to‘lov sanasini yangilaymiz

      if (debt.remaining_amount <= 0) {
        // agar qarz to‘liq yopilgan bo‘lsa statusni CLOSED qilamiz
        debt.remaining_amount = 0;
        debt.debt_status = DebtStatus.CLOSED;
      }

      const payment = this.paymentRepository.create({
        ...createPaymentDto,
        sum: totalPayment,
        debt,
        store,
      });

      await queryRunner.manager.save(payment);
      await queryRunner.manager.save(debt);

      await queryRunner.commitTransaction();
      return {
        status_code: 201,
        message: 'Monthly payment successful',
        data: payment,
      };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new BadRequestException(`Transaction error: ${error.message}`);
    } finally {
      await queryRunner.release();
    }
  }

  // ===================== ISTALGAN SUMMA BILAN TO‘LOV =====================
  async forAnySum(dto: CreatePaymentDto) {
    const queryRunner =
      this.paymentRepository.manager.connection.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const debt = await this.debtRepository.findOne({
        where: { id: dto.debtId },
      });
      const store = await this.storeRepository.findOne({
        where: { id: dto.storeId },
      });

      if (!debt) throw new NotFoundException('Debt not found');
      if (!store) throw new NotFoundException('Store not found');
      if (debt.debt_status === DebtStatus.CLOSED) {
        throw new BadRequestException('Debt is already closed');
      }

      if (dto.sum > debt.remaining_amount || dto.sum <= 0) {
        throw new BadRequestException(
          'Payment sum cannot exceed remaining debt amount or be zero',
        );
      }

      const monthlyPayment = debt.monthly_amount;
      const totalPayment = dto.sum;

      // Qisman to‘lovga ruxsat beramiz
      debt.remaining_amount -= totalPayment;

      // To‘liq oylar qoplangan bo‘lsa, months_paid va next_payment_date yangilanadi
      const monthsCovered = Math.floor(totalPayment / monthlyPayment);
      if (monthsCovered > 0) {
        debt.months_paid += monthsCovered;
        debt.next_payment_date = addMonths(
          new Date(debt.next_payment_date),
          monthsCovered,
        );
      }

      // Agar qarz to‘liq yopilgan bo‘lsa
      if (debt.remaining_amount <= 0) {
        debt.remaining_amount = 0;
        debt.debt_status = DebtStatus.CLOSED;
      }

      const payment = this.paymentRepository.create({
        ...dto,
        sum: totalPayment,
        debt: debt,
        store: store,
      });

      await queryRunner.manager.save(payment);
      await queryRunner.manager.save(debt);

      await queryRunner.commitTransaction();
      return {
        status_code: 201,
        message: 'Payment successfully processed',
        data: payment,
      };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new BadRequestException(`Transaction error: ${error.message}`);
    } finally {
      await queryRunner.release();
    }
  }

  // ===================== TANLANGAN MUDDATLAR BO‘YICHA TO‘LOV =====================
  async forSelectedPeriods(createPaymentDto: CreatePaymentDto, query: any) {
    const queryRunner =
      this.paymentRepository.manager.connection.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const selectedPeriods: number[] = query.selectedPeriods || [];
      // foydalanuvchi tanlagan oylar ro‘yxati
      if (selectedPeriods.length === 0) {
        throw new BadRequestException('No payment periods selected');
      }

      const debt = await this.debtRepository.findOne({
        where: { id: createPaymentDto.debtId },
      });
      const store = await this.storeRepository.findOne({
        where: { id: createPaymentDto.storeId },
      });

      if (!debt) throw new NotFoundException('Debt not found');
      if (!store) throw new NotFoundException('Store not found');
      if (debt.debt_status === DebtStatus.CLOSED) {
        throw new BadRequestException('Debt is already closed');
      }

      const monthlyPayment = debt.monthly_amount;
      // qarzdorning oylik to‘lovi
      const totalMonths = selectedPeriods.length;
      // tanlangan oylar soni
      const totalPayment = monthlyPayment * totalMonths;
      // jami to‘lov summasi

      debt.remaining_amount -= totalPayment;
      // qarz qoldig‘idan to‘lovni ayiramiz
      debt.months_paid += totalMonths;
      // to‘langan oylar sonini qo‘shamiz
      debt.next_payment_date = addMonths(
        new Date(debt.next_payment_date),
        totalMonths,
      );
      // keyingi to‘lov sanasini yangilaymiz

      if (debt.remaining_amount <= 0) {
        // agar qarz to‘liq yopilgan bo‘lsa statusni CLOSED qilamiz
        debt.remaining_amount = 0;
        debt.debt_status = DebtStatus.CLOSED;
      }

      const payment = this.paymentRepository.create({
        ...createPaymentDto,
        sum: totalPayment,
        debt,
        store,
      });

      await queryRunner.manager.save(payment);
      await queryRunner.manager.save(debt);

      await queryRunner.commitTransaction();
      return {
        status_code: 201,
        message: 'Payment successfully processed',
        data: payment,
      };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new BadRequestException(`Transaction error: ${error.message}`);
    } finally {
      await queryRunner.release();
    }
  }

  async getStorePayments(
    storeId: number,
    page: number = 1,
    limit: number = 15,
  ) {
    const [payments, total] = await this.paymentRepository.findAndCount({
      where: { store: { id: storeId } },
      relations: ['debt', 'debt.debtor'],
      order: { created_at: 'DESC', updated_at: 'DESC' }, // oxirgi to‘lovlar birinchi chiqadi
      skip: (page - 1) * limit, // sahifa bo‘yicha o'tish
      take: limit,
    });

    // Har bir to‘lovni created_at sanasi bo‘yicha guruhlash
    const grouped = payments.reduce(
      (acc, payment) => {
        const dateKey = payment.created_at.toISOString().split('T')[0]; // YYYY-MM-DD format
        if (!acc[dateKey]) {
          acc[dateKey] = [];
        }
        acc[dateKey].push(payment);
        return acc;
      },
      {} as Record<string, any[]>,
    );

    // Objectni massivga aylantirish (sanalar bo‘yicha tartiblangan)
    const groupedByDate = Object.keys(grouped)
      .sort((a, b) => new Date(b).getTime() - new Date(a).getTime()) // eng oxirgi sanalar birinchi chiqadi
      .map((date) => ({
        date,
        payments: grouped[date],
      }));

    const totalPages = Math.ceil(total / limit);

    return {
      status_code: 200,
      message: 'success',
      data: groupedByDate,
      pagination: {
        total,
        page,
        limit,
        totalPages,
      },
    };
  }

  async getStoreClosedPayments() {
    const payments = await this.paymentRepository.find({
      relations: ['debt', 'debt.debtor'],
      order: { created_at: 'DESC', updated_at: 'DESC' },
    });
    // Faqat qarzi yopilgan to‘lovlarni filter qilish
    const closedPayments = payments.filter(
      (payment) =>
        payment.debt && payment.debt.debt_status === DebtStatus.CLOSED,
    );
    // Har bir to‘lovni created_at sanasi bo‘yicha guruhlash
    const grouped = closedPayments.reduce(
      (acc, payment) => {
        const dateKey = payment.created_at.toISOString().split('T')[0]; // YYYY-MM-DD
        if (!acc[dateKey]) acc[dateKey] = [];
        acc[dateKey].push(payment);
        return acc;
      },
      {} as Record<string, any[]>,
    );

    // Objectni massivga aylantirish (sanalar bo‘yicha tartiblangan)
    const groupedByDate = Object.keys(grouped)
      .sort((a, b) => new Date(b).getTime() - new Date(a).getTime())
      .map((date) => ({
        date,
        payments: grouped[date],
      }));

    return {
      status_code: 200,
      message: 'success',
      data: groupedByDate,
    };
  }
}
