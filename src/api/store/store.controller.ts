import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  ParseIntPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiConsumes,
  ApiBody,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';

import { StoreService } from './store.service';
import { CreateStoreDto } from './dto/create-store.dto';
import { UpdateStoreDto } from './dto/update-store.dto';

import { JwtGuard } from 'src/common/guard/jwt-auth.guard';
import { AdminGuard } from 'src/common/guard/admin.guard';
import { StoreGuard } from 'src/common/guard/store.guard';
import { SelfGuard } from 'src/common/guard/self.guard';

@ApiTags('Store')
@ApiBearerAuth('Authorization')
@Controller('store')
export class StoreController {
  constructor(private readonly storeService: StoreService) {}

  // ============================================================
  // ADMIN → CREATE STORE
  // ============================================================
  @Post('create')
  // @UseGuards(JwtGuard, AdminGuard)
  @ApiOperation({ summary: 'Admin — yangi store yaratadi' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file'))
  @ApiBody({
    schema: {
      type: 'object',
      required: [
        'full_name',
        'email',
        'phone_number',
        'login',
        'password',
        'pin_code',
      ],
      properties: {
        full_name: { type: 'string' },
        email: { type: 'string' },
        phone_number: { type: 'string' },
        login: { type: 'string' },
        password: { type: 'string' },
        pin_code: { type: 'number' },
        file: { type: 'string', format: 'binary' }, // optional
      },
    },
  })
  createStore(
    @Body() dto: CreateStoreDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.storeService.create(dto, file);
  }

  // ============================================================
  // ADMIN → GET ALL STORES
  // ============================================================
  @Get()
  @UseGuards(JwtGuard, AdminGuard)
  @ApiOperation({ summary: 'Admin — barcha storelarni ko‘rish' })
  getAllStores() {
    return this.storeService.findAll();
  }

  // ============================================================
  // ADMIN → DELETE STORE
  // ============================================================
  @Delete(':id')
  @UseGuards(JwtGuard, AdminGuard)
  @ApiOperation({ summary: 'Admin — store o‘chiradi' })
  @ApiParam({ name: 'id', example: 5 })
  deleteStore(@Param('id', ParseIntPipe) id: number) {
    return this.storeService.remove(id);
  }

  // ============================================================
  // STORE → DATE RANGE DEBTS (⚠️ DOIM ONE-DAY va GET-ONE dan OLDIN)
  // ============================================================
  @Get(':id/date-range')
  @UseGuards(JwtGuard, StoreGuard, SelfGuard)
  @ApiOperation({ summary: 'Store — sanalar oralig‘idagi qarzlar' })
  @ApiQuery({ name: 'start', example: '2024-01-01' })
  @ApiQuery({ name: 'end', example: '2024-02-01' })
  getByDateRange(
    @Param('id', ParseIntPipe) id: number,
    @Query('start') start: string,
    @Query('end') end: string,
  ) {
    return this.storeService.findStoreByDate(id, {
      start: new Date(start),
      end: new Date(end),
    });
  }

  // ============================================================
  // STORE → ONE DAY DEBTS
  // ============================================================
  @Get(':id/one-day')
  @UseGuards(JwtGuard, StoreGuard, SelfGuard)
  @ApiOperation({ summary: 'Store — bir kunga tegishli to‘lovlar' })
  @ApiQuery({ name: 'date', example: '2024-01-20' })
  getOneDayDebts(
    @Param('id', ParseIntPipe) id: number,
    @Query('date') date: string,
  ) {
    return this.storeService.findStoreByDateOne(id, new Date(date));
  }

  // ============================================================
  // STORE → PAYMENT DAYS CALENDAR
  // ============================================================
  @Get(':id/payment-days')
  @UseGuards(JwtGuard, StoreGuard, SelfGuard)
  @ApiOperation({ summary: 'Store — to‘lov kunlari ro‘yxati' })
  getPaymentDays(@Param('id', ParseIntPipe) id: number) {
    return this.storeService.paymentDays(id);
  }

  // ============================================================
  // STORE → STATISTICS
  // ============================================================
  @Get(':id/statistics')
  @UseGuards(JwtGuard, StoreGuard, SelfGuard)
  @ApiOperation({ summary: 'Store — statistikasi' })
  getStatistics(@Param('id', ParseIntPipe) id: number) {
    return this.storeService.storeStatistics(id);
  }

  // ============================================================
  // STORE → GET OWN PROFILE (⚠️ ENG OXIRIDA BO‘LISHI SHART)
  // ============================================================
  @Get(':id')
  @UseGuards(JwtGuard, StoreGuard, SelfGuard)
  @ApiOperation({ summary: 'Store — o‘z profilini ko‘rish' })
  @ApiParam({ name: 'id', example: 7 })
  getOwnStore(@Param('id', ParseIntPipe) id: number) {
    return this.storeService.findOne(id);
  }

  // ============================================================
  // STORE → UPDATE OWN PROFILE
  // ============================================================
  @Patch(':id')
  @UseGuards(JwtGuard, StoreGuard, SelfGuard)
  @ApiOperation({ summary: 'Store — o‘z profilini yangilash' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file'))
  updateStore(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateStoreDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.storeService.update(id, dto, file);
  }
}
