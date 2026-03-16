import { BaseModel } from "src/common/database";
import { Column, Entity, ManyToOne, OneToMany } from "typeorm";
import { Message } from "./message.entity";
import { Store } from "./store.entity";

@Entity('sample_massages')
export class SampleMassage extends BaseModel {
    @Column()
    sample_massage: string 
    // Xabar shabloni matni

    @OneToMany(() => Message, message => message.sample_massage, { onDelete: 'CASCADE', onUpdate: 'CASCADE' })
    messages: Message[] 
    // Ushbu shablon bilan bog‘langan xabarlar

    @ManyToOne(() => Store, store => store.sample_massages, { onDelete: 'CASCADE', onUpdate: 'CASCADE' })
    store: Store 
    // Shablon qaysi do‘konga tegishli
}
