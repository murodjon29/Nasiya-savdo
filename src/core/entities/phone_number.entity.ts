import { BaseModel } from 'src/common/database';
import { Column, Entity, ManyToOne } from 'typeorm';
import { Debtor } from './debtor.entity';

@Entity('phone_numbers')
export class PhoneNumber extends BaseModel {
  @Column()
  phone_number: string;
  // Telefon raqami

  @ManyToOne(() => Debtor, (debtor) => debtor.phone_numbers, {
    onUpdate: 'CASCADE',
  })
  debtor: Debtor;
  // Telefon raqami qaysi debitorga tegishli
}
