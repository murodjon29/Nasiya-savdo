// payment.entity.ts
import { BaseModel } from "src/common/database";
import { Column, Entity, ManyToOne } from "typeorm";
import { Debt } from "./debt.entity";
import { Store } from "./store.entity";

@Entity('payments')
export class Payment extends BaseModel {

    @Column({ type: 'decimal', precision: 12, scale: 2 })
    sum: number; // To‘lov summasi

    @Column({ type: 'date', default: () => 'CURRENT_DATE' })
    payment_date: Date; // To‘lov sanasi

    @ManyToOne(() => Debt, debt => debt.payments, {
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
        nullable: false,
    })
    debt: Debt; // Debt o‘chirilsa → payment lar o‘chadi

    @ManyToOne(() => Store, store => store.payments, {
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
        nullable: false,
    })
    store: Store; // Store o‘chirilsa → payment lar o‘chadi
}
