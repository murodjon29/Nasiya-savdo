import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CurrencyService } from './currency.service';

@ApiTags('Currency')
@Controller('currency')
export class CurrencyController {
  constructor(private readonly currencyService: CurrencyService) {}

  @Get('usd-uzs')
  @ApiOperation({ summary: 'Get USD to UZS exchange rate' })
  @ApiResponse({
    status: 200,
    description: 'Current USD/UZS rate',
    schema: {
      example: {
        currency: 'USD/UZS',
        rate: '12016.61',
        date: '19.12.2025'
      }
    }
  })
  async getUsdRate() {
    return this.currencyService.getRates();
  }
}