import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  Delete,
  Patch,
  UploadedFiles,
  UseInterceptors,
  UseGuards,
  UsePipes,
  ValidationPipe,
  Query,
} from '@nestjs/common';
import { DebtsService } from './debts.service';
import { CreateDebtDto } from './dto/create-debt.dto';
import { UpdateDebtDto } from './dto/update-debt.dto';
import { FilesInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiParam,
  ApiTags,
  ApiResponse,
} from '@nestjs/swagger';
import { JwtGuard } from 'src/common/guard/jwt-auth.guard';
import { StoreGuard } from 'src/common/guard/store.guard';
import { DebtStatus } from 'src/common/enum';

@ApiTags('Debt')
@ApiBearerAuth('Authorization')
@UseGuards(JwtGuard)
@Controller('debt')
export class DebtController {
  constructor(private readonly debtsService: DebtsService) {}

  // ================= CREATE DEBT =================
  @UseGuards(StoreGuard)
  @Post('create')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FilesInterceptor('files'))
  @UsePipes(new ValidationPipe({ transform: true }))
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        debt_name: { type: 'string', example: 'Telefon qarzi' },
        total_amount: { type: 'number', example: 500000 },
        total_month: { type: 'number', example: 3 },
        payment_day: { type: 'number', example: 20 },
        store_id: { type: 'number', example: 1 },
        debtor_id: { type: 'number', example: 14 },
        description: {
          type: 'string',
          example: 'Telefon oldi – 3 oyda qaytaradi',
        },
        files: {
          type: 'array',
          items: { type: 'string', format: 'binary' },
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Debt created successfully',
    schema: {
      example: {
        status_code: 200,
        message: 'Debt created successfully',
        data: {
          id: 1,
          debt_name: 'Telefon qarzi',
          total_amount: 500000,
          total_month: 3,
          monthly_amount: 166666.67,
          payment_day: 20,
          next_payment_date: '2025-12-20',
          remaining_amount: 500000,
          debt_status: 'ACTIVE',
          description: 'Telefon oldi – 3 oyda qaytaradi',
          debtor: { id: 14, name: 'Ali' },
          store: { id: 1, name: 'My Store' },
          images: [],
          payments: [],
        },
      },
    },
  })
  create(
    @Body() dto: CreateDebtDto,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    // Endi debtor_id va store_id ni DTO yoki Guard ichidan olish kerak
    return this.debtsService.create(dto, files, dto.store_id, dto.debtor_id);
  }

  // ================= GET ALL DEBTS =================
  @UseGuards(StoreGuard)
  @Get('all')
  @ApiResponse({ status: 200, description: 'List of debts' })
  findAll( @Query('store_id') store_id: number) {
    return this.debtsService.findAll(store_id);
  }

  // ================= GET ONE DEBT =================
  @UseGuards(StoreGuard)
  @Get(':id')
  @ApiParam({ name: 'id', example: 7 })
  @ApiResponse({ status: 200, description: 'Debt details' })
  findOne(@Param('id') id: number, @Query('store_id') store_id: number) {
    return this.debtsService.findOne(id, store_id);
  }

  // ================= UPDATE DEBT =================
  @UseGuards(StoreGuard)
  @Patch(':id')
  @ApiParam({ name: 'id', example: 22 })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FilesInterceptor('files'))
  @UsePipes(new ValidationPipe({ transform: true }))
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        debt_name: { example: 'Telefon qarzi yangilandi' },
        total_amount: { example: 600000 },
        total_month: { example: 4 },
        payment_day: { example: 25 },
        debt_status: { example: DebtStatus.ACTIVE },
        description: { example: 'Muddat uzaytirildi – 45 kun' },
        files: {
          type: 'array',
          items: { type: 'string', format: 'binary' },
        },
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Debt updated successfully' })
  update(
    @Param('id') id: number,
    @Body() dto: UpdateDebtDto,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    return this.debtsService.update(id, dto, files);
  }

  // ================= DELETE DEBT =================
  @UseGuards(StoreGuard)
  @Delete(':id')
  @ApiParam({ name: 'id', example: 10 })
  @ApiResponse({
    status: 200,
    description: 'Debt deleted successfully',
    schema: {
      example: { status_code: 200, message: 'Debt deleted successfully' },
    },
  })
  delete(@Param('id') id: number) {
    return this.debtsService.remove(id);
  }
}