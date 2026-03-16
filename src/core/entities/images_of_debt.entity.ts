import { BaseModel } from "src/common/database";
import { Column, Entity, ManyToOne } from "typeorm";
import { Debt } from "./debt.entity";

@Entity('images_of_debt')
export class ImagesOfDebt extends BaseModel {
    @Column()
    image: string 
    // Qarzga tegishli rasm fayl nomi yoki URL

    @ManyToOne(() => Debt, debt => debt.images, { onUpdate: 'CASCADE' })
    debt: Debt 
    // Ushbu rasm qaysi qarzga tegishli
}
