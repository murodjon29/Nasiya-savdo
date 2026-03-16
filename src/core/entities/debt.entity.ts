import { Store } from './store.entity';
import { ManyToOne, OneToMany, Column, Entity } from 'typeorm';
import { Debtor } from './debtor.entity';
import { ImagesOfDebt } from './images_of_debt.entity';
import { Payment } from './payment.entity';
import { BaseModel } from 'src/common/database';
import { DebtStatus } from 'src/common/enum';

@Entity('debts')
export class Debt extends BaseModel {

  @Column()
  debt_name: string; 
  // Qarzning nomi (misol: "Telefon sotib olish", "Mashina ta’mirlash")

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  total_amount: number; 
  // Qarzning umumiy summasi, ya’ni qarzdor qancha pul olgan yoki berilishi kerak

  @Column({ type: 'int' })
  total_month: number; 
  // Qarz muddati (oylarda), misol: 12, 24, 36 oy

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  monthly_amount: number; 
  // Har oy qarzdor qancha to‘lashi kerak (total_amount / total_month)

  @Column({ type: 'int' })
  payment_day: number; 
  // Har oy to‘lov qilinadigan kun (1–28)

  @Column({ type: 'date' })
  next_payment_date: Date; 
  // Keyingi rejalashtirilgan to‘lov sanasi, har oy to‘lov amalga oshirilganda yangilanadi

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  remaining_amount: number; 
  // Qarzdan qolgan summa, to‘lov amalga oshirilganda kamayadi

  @Column({ type: 'enum', enum: DebtStatus, default: DebtStatus.ACTIVE })
  debt_status: DebtStatus; 
  // Qarz holati: ACTIVE (faol) yoki CLOSED (yopilgan)

  @Column({ type: 'text', nullable: true })
  description: string; 
  // Qarz tavsifi yoki izohi (misol: "iPhone 15 Pro Max sotib olindi")

  @ManyToOne(() => Debtor, debtor => debtor.debts, { onDelete: 'SET NULL' })
  debtor: Debtor; 
  // Ushbu qarz qaysi qarzdorga tegishli ekanligini belgilaydi

  @ManyToOne(() => Store, store => store.debts, { onDelete: 'CASCADE' })
  store: Store; 
  // Ushbu qarz qaysi do‘kon egasiga tegishli ekanligini belgilaydi

  @OneToMany(() => ImagesOfDebt, image => image.debt, { cascade: true })
  images: ImagesOfDebt[]; 
  // Qarzni tasdiqlovchi yoki unga tegishli rasmlar (receipt, hujjat), cascade bilan birga saqlanadi

  @OneToMany(() => Payment, payment => payment.debt)
  payments: Payment[]; 
  // Qarzdor tomonidan amalga oshirilgan har oy to‘lovlar tarixi

  @Column({ type: 'int', default: 0 })
  months_paid: number; 
  // Dynamic property, DB’da saqlanmaydi, Payment jadvalidan qancha oy yopilganini hisoblash uchun ishlatiladi
}
