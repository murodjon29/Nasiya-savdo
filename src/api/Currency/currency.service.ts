import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';

@Injectable()
export class CurrencyService {
  constructor(private readonly httpService: HttpService) {}

  async getRates() {
    const response = await this.httpService.axiosRef.get(
      'https://cbu.uz/uz/arkhiv-kursov-valyut/json/'
    );

    const data = response.data;

    // kerakli valyutalarni filter qilish
    const usd = data.find((c: any) => c.Ccy === 'USD');
    const eur = data.find((c: any) => c.Ccy === 'EUR');
    const rub = data.find((c: any) => c.Ccy === 'RUB');

    return {
      USD: { rate: usd.Rate, date: usd.Date },
      EUR: { rate: eur.Rate, date: eur.Date },
      RUB: { rate: rub.Rate, date: rub.Date },
    };
  }
}