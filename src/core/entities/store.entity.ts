import { BaseModel } from 'src/common/database';
import { Column, Entity, OneToMany } from 'typeorm';
import { Message } from './message.entity';
import { Likes } from './like.entity';
import { SampleMassage } from './sample_massage.entity';
import { Payment } from './payment.entity';
import { Debtor } from './debtor.entity';
import { Debt } from './debt.entity';

@Entity('stores')
export class Store extends BaseModel {
  @Column({ unique: true })
  login: string;
  // Do'kon login nomi – takrorlanmas bo‘lishi shart

  @Column()
  password: string;
  // Hash qilingan parol

  @Column()
  full_name: string;
  // Do‘kon egasining FIO si

  @Column()
  email: string;
  // Kontakt email

  @Column()
  phone_number: string;
  // Kontakt telefon raqam

  @Column({ nullable: true })
  image: string;
  // Do‘kon logotipi

  @Column()
  pin_code: number;
  // Store tizimga kirish pincode

  @Column({ type: 'decimal', precision: 10, scale: 2, default: '0.00' })
  wallet: number;
  // Do‘kon balansi

  @Column({ default: false })
  is_active: boolean;
  // Aktiv yoki yo‘qligi

  @Column({ default: false })
  is_blocked: boolean;
  // Bloklangan yoki yo‘qligi

  @OneToMany(() => Message, (message) => message.store, {
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  messages: Message[];
  // Storega tegishli barcha message lar

  @OneToMany(() => Likes, (like) => like.store, {
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  likes: Likes[];
  // Storega tegishli like lar

  @OneToMany(() => SampleMassage, (sample) => sample.store, {
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  sample_massages: SampleMassage[];
  // Storega tegishli habar shablonlari

  @OneToMany(() => Debtor, (debtor) => debtor.store, {
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  debtors: Debtor[];
  // Storega tegishli debitorlar

  @OneToMany(() => Payment, (payment) => payment.store, {
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  payments: Payment[];
  // Storega tegishli barcha to‘lovlar

  @Column({ default: 'Store' })
  role: string;
  // Rol tipi

  @OneToMany(() => Debt, (debt) => debt.store, {
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  debts: Debt[];
}
