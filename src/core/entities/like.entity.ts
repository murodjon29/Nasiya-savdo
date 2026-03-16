import { BaseModel } from 'src/common/database';
import { Entity, JoinColumn, ManyToOne, OneToOne } from 'typeorm';
import { Debtor } from './debtor.entity';
import { Store } from './store.entity';

@Entity('likes')
export class Likes extends BaseModel {

  @OneToOne(() => Debtor, debtor => debtor.like, {
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  @JoinColumn({ name: 'debtor_id' })
  debtor: Debtor;
  // Debtor o‘chirilsa → like ham o‘chadi

  @ManyToOne(() => Store, store => store.likes, {
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  @JoinColumn({ name: 'store_id' })
  store: Store;
  // Store o‘chirilsa → like lar ham o‘chadi
}
