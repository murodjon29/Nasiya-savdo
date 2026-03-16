import { BaseModel } from "src/common/database";
import { Column, Entity, ManyToOne } from "typeorm";
import { Debtor } from "./debtor.entity";

@Entity('images_of_debtors')
export class ImagesOfDebtor extends BaseModel {
    @Column()
    image: string 
    // Debitorning rasm fayli yoki URL

    @ManyToOne(() => Debtor, debtor => debtor.images, { onUpdate: 'CASCADE' })
    debtor: Debtor 
    // Rasm qaysi debitorga tegishli
}
