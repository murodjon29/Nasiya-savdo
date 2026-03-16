import { IsNumber } from "class-validator";

export class CreateLikeDto {
    @IsNumber()
    debtor: number;

    @IsNumber()
    store: number;
}
