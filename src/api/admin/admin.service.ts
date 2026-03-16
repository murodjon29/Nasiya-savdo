import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  OnModuleInit,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { CreateAdminDto } from './dto/create-admin.dto';
import { UpdateAdminDto } from './dto/update-admin.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Admin } from '../../core/entities/admin.entity';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { AdminRoles, DebtStatus } from 'src/common/enum';
import { config } from 'src/config';
import { BcryptManage } from 'src/infrastructure/lib/bcrypt';
import { LoginAdminDto } from './dto/login-admin.dto';
import { Response } from 'express';
import { IAdminPayload } from 'src/common/interfaces';
import { Store } from 'src/core/entities/store.entity';
import { Debt } from 'src/core/entities/debt.entity';
import { Debtor } from 'src/core/entities/debtor.entity';

@Injectable()
export class AdminService implements OnModuleInit {
  private readonly logger = new Logger(AdminService.name);

  constructor(
    @InjectRepository(Admin)
    private readonly adminRepository: Repository<Admin>,
    @InjectRepository(Store)
    private readonly storeRepository: Repository<Store>,
    @InjectRepository(Debt) private readonly debtRepository: Repository<Debt>,
    @InjectRepository(Debtor)
    private readonly debtorRepository: Repository<Debtor>,
    private readonly jwtService: JwtService,
    private readonly bcryptManage: BcryptManage,
  ) {}

  // Auto create superadmin
  async onModuleInit() {
    const superadmin = await this.adminRepository.findOne({
      where: { role: AdminRoles.SUPERADMIN },
    });

    if (!superadmin) {
      const spLogin = config.SUPER_ADMIN_LOGIN;
      const spPass = await this.bcryptManage.createBcryptPassword(
        config.SUPER_ADMIN_PASS,
      );

      const superAdmin = this.adminRepository.create({
        username: spLogin,
        password: spPass,
        role: AdminRoles.SUPERADMIN,
        phone_number: '+998901234567',
      });

      await this.adminRepository.save(superAdmin);
      this.logger.log('Superadmin created successfully');
    } else {
      this.logger.log('Superadmin already exists');
    }
  }

  // Login
  async login(logindto: LoginAdminDto, res: Response) {
    const admin = await this.adminRepository.findOne({
      where: { username: logindto.username },
    });
    if (!admin) throw new NotFoundException('Admin not found');

    const isMatch = await this.bcryptManage.comparePassword(
      logindto.password,
      admin.password,
    );
    if (!isMatch) throw new NotFoundException('Admin not found');

    const payload: IAdminPayload = {
      sub: admin.id,
      username: admin.username,
      role: admin.role,
    };

    const access_token = this.jwtService.sign(payload, {
      secret: config.ACCESS_TOKEN_KEY,
      expiresIn: '24h',
    });

    const refresh_token = this.jwtService.sign(payload, {
      secret: config.REFRESH_TOKEN_KEY,
      expiresIn: '30d',
    });

    await this.writeToCookie(refresh_token, res);

    return {
      access_token,
      refresh_token,
      admin,
    };
  }

  // Refresh token
  async refreshtoken(refresh_token: string) {
    let data: IAdminPayload;
    try {
      data = this.jwtService.verify(refresh_token, {
        secret: config.REFRESH_TOKEN_KEY,
      });
    } catch (error) {
      throw new BadRequestException('Invalid refresh token');
    }

    const admin = await this.adminRepository.findOne({
      where: { id: data.sub },
    });
    if (!admin) throw new NotFoundException('Admin not found');

    const payload: IAdminPayload = {
      sub: admin.id,
      username: admin.username,
      role: admin.role,
    };

    const access_token = this.jwtService.sign(payload, {
      secret: config.ACCESS_TOKEN_KEY,
      expiresIn: '24h',
    });

    return {
      status_code: 200,
      message: 'success',
      data: {
        token: access_token,
        expire: config.ACCESS_TOKEN_TIME,
      },
    };
  }

  // Logout
  async logout(refresh_token: string, res: Response) {
    let data: IAdminPayload;
    try {
      data = this.jwtService.verify(refresh_token, {
        secret: config.REFRESH_TOKEN_KEY,
      });
    } catch (error) {
      throw new BadRequestException('Invalid refresh token');
    }

    const admin = await this.adminRepository.findOne({
      where: { id: data.sub },
    });
    if (!admin) throw new NotFoundException('Admin not found');

    res.clearCookie('refresh_token_admin');
    return { status_code: 200, message: 'success', data: {} };
  }

  // Create admin
  async create(createAdminDto: CreateAdminDto) {
    const existingAdmin = await this.adminRepository.findOne({
      where: { username: createAdminDto.username },
    });
    if (existingAdmin) throw new ConflictException('Admin already exists');

    if (
      await this.adminRepository.findOne({
        where: { phone_number: createAdminDto.phone_number },
      })
    )
      throw new ConflictException(
        'Admin with this phone number already exists',
      );
    createAdminDto.password = await this.bcryptManage.createBcryptPassword(
      createAdminDto.password,
    );

    const newAdmin = this.adminRepository.create({ ...createAdminDto });
    await this.adminRepository.save(newAdmin);

    return { status_code: 201, message: 'success', data: newAdmin };
  }

  // Write refresh token to cookie
  private async writeToCookie(refresh_token: string, res: Response) {
    try {
      res.cookie('refresh_token_admin', refresh_token, {
        maxAge: 15 * 24 * 60 * 60 * 1000, // 15 days
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
      });
    } catch (error) {
      throw new BadRequestException('Error writing cookie');
    }
  }

  // Find all admins
  async findAll() {
    const admins = await this.adminRepository.find();
    return { status_code: 200, message: 'success', data: admins };
  }

  // Find one admin
  async findOne(id: number) {
    const admin = await this.adminRepository.findOne({ where: { id } });
    if (!admin) throw new NotFoundException(`Admin with id ${id} not found`);
    return { status_code: 200, message: 'success', data: admin };
  }

  // Update admin
  async update(id: number, updateAdminDto: UpdateAdminDto) {
    const admin = await this.adminRepository.findOne({ where: { id } });
    if (!admin) throw new NotFoundException(`Admin with id ${id} not found`);
    if (admin.role === AdminRoles.SUPERADMIN)
      throw new ForbiddenException('Super admin cannot be updated');

    await this.adminRepository.update(id, updateAdminDto);
    const updatedAdmin = await this.adminRepository.findOne({ where: { id } });

    return { status_code: 200, message: 'success', data: updatedAdmin };
  }

  // Delete admin
  async remove(id: number) {
    const admin = await this.adminRepository.findOne({ where: { id } });
    if (!admin) throw new NotFoundException(`Admin with id ${id} not found`);
    if (admin.role === AdminRoles.SUPERADMIN)
      throw new ForbiddenException('Super admin cannot be deleted');

    await this.adminRepository.delete(id);
    return { status_code: 200, message: 'success', data: {} };
  }

  async adminStatistic() {
    const stores = await this.storeRepository.find({ relations: ['payments', 'debtors', 'debtors.debts', 'payments.debt'] });
    const debtors = await this.debtorRepository.find({ relations: ['debts'] });
    const closedDebts = await this.debtRepository.find({
      where: { debt_status: DebtStatus.CLOSED },
    });
    const debts = await this.debtRepository.find({ relations: ['debtor'] });
    return {
      status_code: 200,
      message: 'success',
      data: {

        total_users: stores.length,
        stores,
        totalDebtors: debtors.length,
        debtors: debtors,
        total_closed_debts: closedDebts.length,
        closed_debts: closedDebts,
        debts
      }
    }
  }

}
