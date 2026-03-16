import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  ParseIntPipe,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { PaymentService } from './payment.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
  ApiBody,
  ApiParam,
} from '@nestjs/swagger';
import { JwtGuard } from 'src/common/guard/jwt-auth.guard';
import { AdminGuard } from 'src/common/guard/admin.guard';
import { StoreGuard } from 'src/common/guard/store.guard';

@ApiBearerAuth('Authorization')
@ApiTags('Payment API')
@Controller('payment')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Get('closed')
  @UseGuards(JwtGuard, AdminGuard)
  @ApiOperation({
    summary: 'Get closed debts payments grouped by date (no pagination)',
  })
  async getClosedPayments() {
    return this.paymentService.getStoreClosedPayments();
  }

  // ===================== FIND ALL PAYMENTS =====================
  @UseGuards(JwtGuard, AdminGuard)
  @ApiOperation({ summary: 'Admin — find all payments' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'List of payments',
    schema: {
      example: {
        status_code: 200,
        message: 'success',
        data: [
          {
            id: 1,
            sum: 300.0,
            payment_date: '2025-01-23',
            debtId: 4,
            storeId: 1,
          },
        ],
      },
    },
  })
  @Get()
  findAll() {
    return this.paymentService.findAll();
  }

  // ===================== FIND ONE PAYMENT =====================
  @UseGuards(JwtGuard)
  @ApiOperation({ summary: 'Get a single payment by ID' })
  @ApiParam({
    name: 'id',
    description: 'Payment ID',
    type: 'number',
    example: 1,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Payment found',
    schema: {
      example: {
        status_code: 200,
        message: 'success',
        data: {
          id: 1,
          sum: 300.0,
          payment_date: '2025-01-23',
          debtId: 4,
          storeId: 1,
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Payment not found',
    schema: { example: { status_code: 404, message: 'Payment not found' } },
  })
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.paymentService.findOneById(id);
  }

  // ===================== CREATE PAYMENT =====================
  @UseGuards(JwtGuard, StoreGuard)
  @ApiOperation({ summary: 'Store — create a new payment' })
  @ApiBody({ type: CreatePaymentDto })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Payment created',
    schema: {
      example: {
        status_code: 201,
        message: 'success',
        data: {
          id: 3,
          sum: 400.0,
          payment_date: '2025-01-25',
          debtId: 4,
          storeId: 1,
        },
      },
    },
  })
  @Post()
  create(@Body() dto: CreatePaymentDto) {
    return this.paymentService.create(dto);
  }

  // ===================== UPDATE PAYMENT =====================
  @UseGuards(JwtGuard, AdminGuard)
  @ApiOperation({ summary: 'Admin — update a payment by ID' })
  @ApiParam({
    name: 'id',
    description: 'Payment ID',
    type: 'number',
    example: 1,
  })
  @ApiBody({ type: UpdatePaymentDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Payment updated',
    schema: { example: { status_code: 200, message: 'success', data: {} } },
  })
  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdatePaymentDto) {
    return this.paymentService.update(id, dto);
  }

  // ===================== DELETE PAYMENT =====================
  @UseGuards(JwtGuard, AdminGuard)
  @ApiOperation({ summary: 'Admin — delete a payment by ID' })
  @ApiParam({
    name: 'id',
    description: 'Payment ID',
    type: 'number',
    example: 1,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Payment deleted',
    schema: { example: { status_code: 200, message: 'success', data: {} } },
  })
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.paymentService.delete(id);
  }

  // ===================== CREATE PAYMENT FOR MULTIPLE MONTHS =====================
  @UseGuards(JwtGuard, StoreGuard)
  @ApiOperation({
    summary: 'Store — create payment for specific number of months',
  })
  @ApiQuery({ name: 'monthCount', required: true, type: Number, example: 2 })
  @ApiBody({ type: CreatePaymentDto })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Payment created for multiple months',
    schema: {
      example: {
        status_code: 201,
        message: 'Payment successfully processed',
        data: {
          id: 4,
          sum: 600.0,
          payment_date: '2025-01-26',
          debtId: 4,
          storeId: 1,
        },
      },
    },
  })
  @Post('for-month')
  forMonth(
    @Body() dto: CreatePaymentDto,
    @Query('monthCount') monthCount: number,
  ) {
    return this.paymentService.forMonth(dto, { monthCount });
  }

  // ===================== CREATE PAYMENT FOR CUSTOM SUM =====================
  @UseGuards(JwtGuard, StoreGuard)
  @ApiOperation({ summary: 'Store — create payment for any sum' })
  @ApiBody({ type: CreatePaymentDto })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Payment created for custom sum',
    schema: {
      example: {
        status_code: 201,
        message: 'Payment successfully processed',
        data: {
          id: 5,
          sum: 750.0,
          payment_date: '2025-01-27',
          debtId: 4,
          storeId: 1,
        },
      },
    },
  })
  @Post('for-any-sum')
  forAnySum(@Body() dto: CreatePaymentDto) {
    return this.paymentService.forAnySum(dto);
  }

  // ===================== CREATE PAYMENT FOR SELECTED PERIODS =====================
  @UseGuards(JwtGuard, StoreGuard)
  @ApiOperation({ summary: 'Store — create payment for selected periods' })
  @ApiQuery({
    name: 'selectedPeriods',
    required: true,
    type: [Number],
    example: [3, 5, 6],
    description: 'List of selected months',
  })
  @ApiBody({ type: CreatePaymentDto })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Payment created for selected periods',
    schema: {
      example: {
        status_code: 201,
        message: 'Payment successfully processed',
        data: {
          id: 6,
          sum: 2400.0,
          payment_date: '2025-01-28',
          debtId: 4,
          storeId: 1,
        },
      },
    },
  })
  @Post('for-selected-periods')
  forSelectedPeriods(
    @Body() dto: CreatePaymentDto,
    @Query('selectedPeriods') selectedPeriods: number[],
  ) {
    return this.paymentService.forSelectedPeriods(dto, { selectedPeriods });
  }

  @UseGuards(JwtGuard, StoreGuard)
  @Get('store/:storeId')
  @ApiParam({
    name: 'storeId',
    type: Number,
    description: 'Store ID',
    example: 1,
  })
  @ApiQuery({
    name: 'page',
    type: Number,
    required: false,
    description: 'Page number (default: 1)',
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    type: Number,
    required: false,
    description: 'Items per page (default: 10)',
    example: 10,
  })
  @ApiResponse({
    status: 200,
    description: 'List of payments for the given store with pagination',
    schema: {
      example: {
        status_code: 200,
        message: 'success',
        data: [
          {
            id: 12,
            amount: 50000,
            created_at: '2025-12-20T14:32:00.000Z',
            store: {
              id: 1,
              name: 'Mega Market',
            },
            debt: {
              id: 3,
              total: 150000,
              remaining: 100000,
            },
          },
        ],
        pagination: {
          total: 25,
          page: 1,
          limit: 10,
          totalPages: 3,
        },
      },
    },
  })
  async getStorePayments(
    @Param('storeId') storeId: number,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 15,
  ) {
    return this.paymentService.getStorePayments(storeId, page, limit);
  }
}
