import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Res,
  UseGuards,
} from '@nestjs/common';
import { AdminService } from './admin.service';
import { CreateAdminDto } from './dto/create-admin.dto';
import { UpdateAdminDto } from './dto/update-admin.dto';
import { LoginAdminDto } from './dto/login-admin.dto';

import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiParam,
  ApiBearerAuth,
} from '@nestjs/swagger';
import type { Response } from 'express';

import { JwtGuard } from 'src/common/guard/jwt-auth.guard';
import { RolesGuard } from 'src/common/guard/roles.guard';
import { Roles } from 'src/common/decorator/roles.decorator';
import { AdminRoles } from 'src/common/enum';
import { SelfGuard } from 'src/common/guard/self.guard';
import { AdminGuard } from 'src/common/guard/admin.guard';

@ApiTags('Admin')
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  // ============================================================
  //                         LOGIN
  // ============================================================
  @Post('login')
  @ApiOperation({ summary: 'Admin login qilish (token kerak emas)' })
  @ApiBody({
    schema: {
      example: {
        username: 'murodjon',
        password: 'Murodjon2005.',
      },
    },
  })
  @ApiResponse({
    status: 201,
    schema: {
      example: {
        status_code: 201,
        message: 'success',
        data: {
          access_token: 'eyJh...',
          refresh_token: 'eyJh...',
          expire: '24h',
        },
      },
    },
  })
  login(@Body() dto: LoginAdminDto, @Res({ passthrough: true }) res: Response) {
    return this.adminService.login(dto, res);
  }

  // ============================================================
  //                     REFRESH TOKEN (NO GUARD)
  // ============================================================
  @Post('refresh')
  @ApiOperation({ summary: 'Refresh token orqali yangi access_token olish' })
  @ApiBody({
    schema: {
      example: {
        refresh_token: 'eyJh...',
      },
    },
  })
  @ApiResponse({
    status: 200,
    schema: {
      example: {
        status_code: 200,
        message: 'success',
        data: {
          access_token: 'newAccessToken',
          refresh_token: 'newRefreshToken',
          expire: '24h',
        },
      },
    },
  })
  refreshtoken(@Body('refresh_token') token: string) {
    return this.adminService.refreshtoken(token);
  }

  // ============================================================
  //                     LOGOUT (NO GUARD)
  // ============================================================
  @Post('logout')
  @ApiOperation({ summary: 'Admin tizimdan chiqishi (refresh token bilan)' })
  @ApiBody({
    schema: {
      example: {
        refresh_token: 'eyJh...',
      },
    },
  })
  logout(
    @Body('refresh_token') token: string,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.adminService.logout(token, res);
  }

  // ============================================================
  //                      CREATE ADMIN (SUPERADMIN ONLY)
  // ============================================================
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(AdminRoles.SUPERADMIN)
  @ApiBearerAuth('Authorization')
  @Post()
  @ApiOperation({ summary: 'Yangi admin yaratish (faqat SUPERADMIN)' })
  @ApiBody({
    schema: {
      example: {
        username: 'moderator1',
        password: 'Admin123!',
        phone_number: '+998901234567',
        admin_role: 'ADMIN',
      },
    },
  })
  create(@Body() dto: CreateAdminDto) {
    return this.adminService.create(dto);
  }

  // ============================================================
  //                      GET ALL ADMINS (SUPERADMIN)
  // ============================================================
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(AdminRoles.SUPERADMIN)
  @ApiBearerAuth('Authorization')
  @Get()
  @ApiOperation({ summary: 'Barcha adminlarni olish (faqat SUPERADMIN)' })
  findAll() {
    return this.adminService.findAll();
  }

  // ============================================================
  //                      GET STATISTICS (SUPERADMIN)
  // ============================================================
  @UseGuards(JwtGuard, AdminGuard)
  @ApiBearerAuth('Authorization')
  @Get('statistics')
  @ApiOperation({ summary: 'Get admin statistics' })
  @ApiResponse({
    status: 200,
    description: 'Statistics successfully retrieved',
    schema: {
      example: {
        status_code: 200,
        message: 'success',
        data: {
          total_users: 5,
          stores: [
            {
              id: 1,
              name: 'Store A',
              payments: [
                { id: 101, amount: 500, date: '2025-01-01' },
                { id: 102, amount: 300, date: '2025-01-05' },
              ],
            },
            {
              id: 2,
              name: 'Store B',
              payments: [],
            },
          ],
          totalDebtors: 3,
          debtors: [
            {
              id: 1,
              full_name: 'John Doe',
              debts: [
                { id: 201, amount: 1000, debt_status: 'OPEN' },
                { id: 202, amount: 500, debt_status: 'CLOSED' },
              ],
            },
          ],
          total_closed_debts: 2,
          closed_debts: [
            { id: 202, amount: 500, debt_status: 'CLOSED' },
            { id: 203, amount: 700, debt_status: 'CLOSED' },
          ],
          debts: [
            {
              id: 201,
              amount: 1000,
              debt_status: 'OPEN',
              debtor: { id: 1, full_name: 'John Doe' },
            },
            {
              id: 202,
              amount: 500,
              debt_status: 'CLOSED',
              debtor: { id: 1, full_name: 'John Doe' },
            },
          ],
        },
      },
    },
  })
  async getStatistics() {
    return this.adminService.adminStatistic();
  }

  // ============================================================
  //                    GET ONE ADMIN (SELF ONLY)
  // ============================================================
  @UseGuards(JwtGuard, SelfGuard)
  @ApiBearerAuth('Authorization')
  @ApiParam({ name: 'id', example: 3 })
  @Get(':id')
  @ApiOperation({ summary: 'Bitta admin haqida malumot (faqat o‘zi)' })
  findOne(@Param('id') id: string) {
    return this.adminService.findOne(+id);
  }

  // ============================================================
  //                    UPDATE ADMIN (SELF ONLY)
  // ============================================================
  @UseGuards(JwtGuard, SelfGuard)
  @ApiBearerAuth('Authorization')
  @Patch(':id')
  @ApiOperation({ summary: 'Admin malumotlarini yangilash (faqat o‘zi)' })
  @ApiBody({
    schema: {
      example: {
        username: 'murodjon_updated',
        phone_number: '+998901112233',
        password: 'NewPass123!',
      },
    },
  })
  update(@Param('id') id: string, @Body() dto: UpdateAdminDto) {
    return this.adminService.update(+id, dto);
  }

  // ============================================================
  //               DELETE ADMIN (SUPERADMIN ONLY)
  // ============================================================
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(AdminRoles.SUPERADMIN)
  @ApiBearerAuth('Authorization')
  @Delete(':id')
  @ApiOperation({ summary: 'Adminni o‘chirish (faqat SUPERADMIN)' })
  remove(@Param('id') id: string) {
    return this.adminService.remove(+id);
  }
}
