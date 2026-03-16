import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { ExcelService } from './excel.service';
import { ApiTags, ApiOperation, ApiParam, ApiResponse } from '@nestjs/swagger';

@ApiTags('Excel')
@Controller('excel')
export class ExcelController {
  constructor(private readonly excelService: ExcelService) {}

  @Get('export/:storeId')
  @ApiOperation({
    summary: 'Store ga tegishli qarzlarni Excel fayl qilib yaratadi va link beradi',
  })
  @ApiParam({
    name: 'storeId',
    type: Number,
    example: 3,
    description: 'Store ID',
  })
  @ApiResponse({
    status: 200,
    description: 'Fayl yaratildi va link qaytarildi',
    schema: { type: 'string', example: '/uploads/store-3-debts.xlsx' },
  })
  @ApiResponse({
    status: 404,
    description: 'Store topilmadi',
    schema: { example: { statusCode: 404, message: 'Store not found' } },
  })
  async exportExcel(@Param('storeId', ParseIntPipe) storeId: number) {
    const fileUrl = await this.excelService.exportStoreDebts(storeId);
    return { fileUrl };
  }
}
