import { BaseModel } from "src/common/database";
import { Column, Entity, JoinColumn, ManyToOne, OneToMany, OneToOne } from "typeorm";
import { Debt } from "./debt.entity";
import { ImagesOfDebtor } from "./images_of_debtor.entity";
import { Likes } from "./like.entity";
import { Message } from "./message.entity";
import { PhoneNumber } from "./phone_number.entity";
import { Store } from "./store.entity";

@Entity('debtors')
export class Debtor extends BaseModel {

    @Column()
    full_name: string 
    // Debtor FIO

    @Column()
    description: string 
    // Izoh

    @Column()
    address: string 
    // Manzil

    @OneToMany(() => Debt, debt => debt.debtor, {
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
    })
    debts: Debt[] 
    // Debtor o‘chirilsa → qarzlar o‘chadi

    @OneToMany(() => ImagesOfDebtor, image => image.debtor, {
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
    })
    images: ImagesOfDebtor[] 
    // Debtor o‘chirilsa → rasmlar o‘chadi

    @OneToOne(() => Likes, like => like.debtor, {
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
    })
    like: Likes 
    // Debtor o‘chirilsa → like o‘chadi

    @OneToMany(() => Message, message => message.debtor, {
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
    })
    messages: Message[] 
    // Debtor o‘chirilsa → message lar o‘chadi

    @OneToMany(() => PhoneNumber, phone_number => phone_number.debtor, {
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
    })
    phone_numbers: PhoneNumber[] 
    // Debtor o‘chirilsa → telefon raqamlar o‘chadi

    @ManyToOne(() => Store, store => store.debtors, {
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE'
    })
    @JoinColumn({name: 'store_id'})
    store: Store
    // Store o‘chirilsa → debtorlar o‘chadi
}
