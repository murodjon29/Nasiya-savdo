import { BaseModel } from "src/common/database";
import { AdminRoles } from "src/common/enum";
import { Column, Entity } from "typeorm";

@Entity('admin')
export class Admin extends BaseModel {
    @Column({ unique: true })
    username: string; 
    // Admin foydalanuvchisining login nomi, unik bo'lishi shart

    @Column()
    password: string; 
    // Admin foydalanuvchisining paroli, hash qilingan holda saqlanadi

    @Column({ type: 'enum', enum: AdminRoles, default: AdminRoles.ADMIN })
    role: AdminRoles;
    // Adminning roli: 'SUPERADMIN', 'ADMIN', yoki boshqa rollar (enum orqali)
    // Default: AdminRoles.ADMIN

    @Column({ unique: true })
    phone_number: string; 
    // Adminning telefon raqami, unik bo'lishi shart
}
