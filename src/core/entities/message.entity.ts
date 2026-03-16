import { BaseModel } from 'src/common/database';
import { MessageStatus } from 'src/common/enum';
import { Column, Entity, ManyToOne } from 'typeorm';
import { Debtor } from './debtor.entity';
import { SampleMassage } from './sample_massage.entity';
import { Store } from './store.entity';

@Entity('messages')
export class Message extends BaseModel {

  @Column()
  message: string;
  // Xabar matni

  @Column({ type: 'enum', enum: MessageStatus, default: MessageStatus.PENDING })
  status: MessageStatus;
  // Status: PENDING, SENT, READ,...

  @ManyToOne(() => Debtor, debtor => debtor.messages, {
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE'
  })
  debtor: Debtor;
  // Debtor o‘chirilsa → message lar o‘chadi

  @ManyToOne(() => SampleMassage, sample => sample.messages, {
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE'
  })
  sample_massage: SampleMassage;
  // Sample o‘chirilsa → message lar o‘chadi

  @ManyToOne(() => Store, store => store.messages, {
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE'
  })
  store: Store;
  // Store o‘chirilsa → message lar o‘chadi
}
