import { IsNotEmpty, IsString, IsStrongPassword } from "class-validator";

export class LoginAdminDto {
    @IsString()
    @IsNotEmpty()
    username: string;

    @IsString()
    @IsNotEmpty()
    @IsStrongPassword()
    password: string;
}