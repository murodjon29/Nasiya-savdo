import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  Delete,
  Patch,
  Query,
  UploadedFiles,
  UseInterceptors,
  UseGuards,
} from '@nestjs/common';
import { DebtorService } from './debtor.service';
import { CreateDebtorDto } from './dto/create-debtor.dto';
import { UpdateDebtorDto } from './dto/update-debtor.dto';
import { FilesInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { JwtGuard } from 'src/common/guard/jwt-auth.guard';
import { StoreGuard } from 'src/common/guard/store.guard';

@ApiTags('Debtor')
@ApiBearerAuth('Authorization')
@UseGuards(JwtGuard)
@Controller('debtor')
export class DebtorController {
  constructor(private readonly debtorService: DebtorService) {}

  // ============================================================
  //  CREATE DEBTOR
  // ============================================================
  @UseGuards(StoreGuard)
  @Post('create')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FilesInterceptor('files'))
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        full_name: { example: 'Ali Valiyev' },
        address: { example: 'Toshkent, Chilonzor 12-daha' },
        description: { example: 'Doimiy xaridor' },
        phone_numbers: {
          type: 'array',
          items: { example: '+998901234567' },
        },
        files: {
          type: 'array',
          items: { type: 'string', format: 'binary' },
        },
      },
    },
  })
  create(
    @Body() dto: CreateDebtorDto,
    @UploadedFiles() files: Express.Multer.File[],
    @Query('store_id') store_id: number,
  ) {
    return this.debtorService.create(dto, store_id, files);
  }

  // ============================================================
  //  GET ALL DEBTORS
  // ============================================================
  @UseGuards(StoreGuard)
  @Get('all')
  @ApiQuery({
    name: 'store_id',
    example: 5,
    required: true,
  })
  findAll(@Query() query) {
    return this.debtorService.findAll({
      where: { store: { id: query.store_id } },
      relations: ['images', 'phone_numbers', 'debts', 'debts.images'],
    });
  }

  // ============================================================
  //  GET ONE DEBTOR
  // ============================================================
  @UseGuards(StoreGuard)
  @Get(':id')
  @ApiParam({
    name: 'id',
    example: 10,
  })
  @ApiQuery({
    name: 'store_id',
    example: 2,
    required: true,
  })
  findOne(@Param('id') id: number, @Query('store_id') storeId: number) {
    return this.debtorService.findOne(id, {
      where: { store: { id: storeId } },
    });
  }

  // ============================================================
  //  SEARCH DEBTOR
  // ============================================================
  @UseGuards(StoreGuard)
  @Get('search/list')
  @ApiQuery({
    name: 'store_id',
    example: 3,
    required: true,
  })
  @ApiQuery({
    name: 'search_by',
    example: 'FULL_NAME',
    required: true,
  })
  @ApiQuery({
    name: 'search',
    example: 'Ali',
    required: true,
  })
  @ApiQuery({
    name: 'order_by',
    example: 'ASC',
    required: false,
  })
  @ApiQuery({
    name: 'skip',
    example: 0,
    required: false,
  })
  @ApiQuery({
    name: 'take',
    example: 10,
    required: false,
  })
  search(@Query() query) {
    return this.debtorService.searchDebtor(query.store_id, query);
  }

  // ============================================================
  //  UPDATE DEBTOR
  // ============================================================
  @UseGuards(StoreGuard)
  @Patch(':id')
  @ApiParam({
    name: 'id',
    example: 12,
  })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FilesInterceptor('files'))
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        full_name: { example: 'Ali Xolmirzayev' },
        address: { example: 'Yunusobod 19-kvartal' },
        description: { example: 'Yangi maʼlumot' },
        phone_numbers: {
          type: 'array',
          items: { example: '+998909090909' },
        },
        files: {
          type: 'array',
          items: { type: 'string', format: 'binary' },
        },
      },
    },
  })
  update(
    @Param('id') id: number,
    @Body() dto: UpdateDebtorDto,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    return this.debtorService.update(id, dto, files);
  }

  // ============================================================
  //  DELETE DEBTOR
  // ============================================================
  @UseGuards(StoreGuard)
  @Delete(':id')
  @ApiParam({
    name: 'id',
    example: 15,
  })
  delete(@Param('id') id: number) {
    return this.debtorService.delete(id);
  }
}
