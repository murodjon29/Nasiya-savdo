import * as XLSX from 'xlsx';
import * as fs from 'fs';
import * as path from 'path';
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Debt } from 'src/core/entities/debt.entity';
import { Store } from 'src/core/entities/store.entity';

@Injectable()
export class ExcelService {
  constructor(
    @InjectRepository(Debt)
    private debtRepo: Repository<Debt>,

    @InjectRepository(Store)
    private storeRepo: Repository<Store>,
  ) {}

  async exportStoreDebts(storeId: number): Promise<string> {
    // 1️⃣ Store mavjudligini tekshirish
    const store = await this.storeRepo.findOneBy({ id: storeId });
    if (!store) throw new NotFoundException('Store not found');

    // 2️⃣ Storega tegishli qarzlar va relationlar
    const debts = await this.debtRepo.find({
      where: { store: { id: storeId } },
      relations: ['debtor', 'debtor.phone_numbers', 'payments'],
      order: { id: 'ASC' },
    });

    // 3️⃣ Har bir qarzdor uchun rowlar tayyorlash
    const rows = debts.reduce(
      (
        acc: Array<{
          qarzdor_ism_familiyasi: string;
          qarzdor_telefon_raqamlari: string;
          qarzdor_addressi: string;
          qarzdor_tavsifi: string;
          qarz_nomi: string;
          qarz_umumiy_summasi: number;
          qarz_qolgan_summasi: number;
          qarz_muddati: number;
          qarz_tolanish_sana: number;
          qarz_status: string;
          qarz_tavsifi: string;
          qarz_olgan_sana: Date;
          keyingi_tolov_sana: Date;
          qarz_oylik_summasi: number;
          qarz_tolangan_oylar_soni: number;
          qarz_tolovlar_soni: number;
          qarz_tolovlar_summasi: number;
          qarz_tolongan_sanalar: string;
        }>,
        debt,
      ) => {
        const phoneNumbers = debt.debtor?.phone_numbers ?? [];
        const payments = debt.payments ?? [];

        // mavjud qarzdorni tekshirish
        const existing = acc.find(
          (r) => r.qarzdor_ism_familiyasi === debt.debtor?.full_name,
        );
        if (existing) {
          // mavjud rowga qarz nomi, summalar va payment sanalarini qo‘shish
          existing.qarz_nomi += ', ' + debt.debt_name;
          existing.qarz_umumiy_summasi += debt.total_amount;
          existing.qarz_qolgan_summasi += debt.remaining_amount;
          existing.qarz_tolovlar_soni += payments.length;
          existing.qarz_tolovlar_summasi += payments.reduce(
            (acc, p) => acc + p.sum,
            0,
          );
        } else {
          acc.push({
            qarzdor_ism_familiyasi: debt.debtor?.full_name ?? '',
            qarzdor_telefon_raqamlari: phoneNumbers
              .map((p) => p.phone_number)
              .join(', '),
            qarzdor_addressi: debt.debtor?.address ?? '',
            qarzdor_tavsifi: debt.debtor?.description ?? '',
            qarz_nomi: debt.debt_name,
            qarz_umumiy_summasi: debt.total_amount,
            qarz_qolgan_summasi: debt.remaining_amount,
            qarz_muddati: debt.total_month,
            qarz_tolanish_sana: debt.payment_day,
            qarz_status: debt.debt_status,
            qarz_tavsifi: debt.description,
            qarz_olgan_sana: debt.created_at,
            keyingi_tolov_sana: debt.next_payment_date,
            qarz_oylik_summasi: debt.monthly_amount,
            qarz_tolangan_oylar_soni: debt.months_paid,
            qarz_tolovlar_soni: payments.length,
            qarz_tolovlar_summasi: payments.reduce((acc, p) => acc + p.sum, 0),
            qarz_tolongan_sanalar: payments
              .map((p) =>
                p.created_at ? p.created_at.toISOString().split('T')[0] : '',
              )
              .filter((d) => d)
              .join(','),
          });
        }

        return acc;
      },
      [],
    );

    // 4️⃣ Excel sheet yaratish
    const sheet = XLSX.utils.json_to_sheet(rows, { skipHeader: false });

    // 5️⃣ Ustun kengliklarini avtomatik hisoblash
    const keys = Object.keys(rows[0] || {});
    sheet['!cols'] = keys.map((key) => {
      const maxLength = Math.max(
        key.length,
        ...rows.map((row) => String(row[key] ?? '').length),
      );
      return { wch: maxLength + 2 }; // +2 biroz bo‘sh joy
    });

    // 6️⃣ Matnlarni markazlashtirish
    Object.keys(sheet).forEach((cell) => {
      if (cell[0] === '!') return;
      if (!sheet[cell].s) sheet[cell].s = {};
      sheet[cell].s.alignment = { horizontal: 'center', vertical: 'center' };
    });

    // 7️⃣ Workbook yaratish va sheet qo‘shish
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, sheet, 'Debts');

    // 8️⃣ Faylni serverga saqlash
    const uploadsDir = path.join(__dirname, '..', '..', '..', 'uploads');
    if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir);

    const fileName = `store-${storeId}-debts.xlsx`;
    const filePath = path.join(uploadsDir, fileName);

    XLSX.writeFile(workbook, filePath);

    // 9️⃣ Fayl URL qaytarish
    return `https://nasiya-savdo.uz/api/v1/uploads/${fileName}`;
  }
}
