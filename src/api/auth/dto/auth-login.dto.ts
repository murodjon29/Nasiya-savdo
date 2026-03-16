import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString, IsStrongPassword } from "class-validator";

export class AuthLoginDto {
    @ApiProperty({
        example: 'murodjon',
        description: 'store enter login',
    })
    @IsNotEmpty()
    @IsString()
    login: string;

    @ApiProperty({
        example: 'Murodjon2005.',
        description: 'store enter password',
    })
    @IsNotEmpty()
    @IsString()
    @IsStrongPassword()
    password: string;
}
