import { BadRequestException, Injectable } from '@nestjs/common';
import { AuthLoginDto } from './dto/auth-login.dto';
import { StoreService } from '../store/store.service';
import { JwtService } from '@nestjs/jwt';
import { BcryptManage } from 'src/infrastructure/lib/bcrypt';
import { IPayload } from 'src/common/interfaces';
import { Response } from 'express';
import { config } from 'src/config';

@Injectable()
export class AuthService {
  constructor(
    private readonly storeService: StoreService,
    private readonly jwtService: JwtService,
    private readonly bcryptManage: BcryptManage,
  ) {}

  async login(createAuthDto: AuthLoginDto, res: Response) {
    const store = await this.storeService.findByLogin(createAuthDto.login);
    if (!store) throw new BadRequestException('login or password not found!');
    const isMatchPassword = await this.bcryptManage.comparePassword(
      createAuthDto.password,
      store.data.password,
    );
    await this.storeService.update(store.data.id, {
      is_active: true,
    } as any);
    if (!isMatchPassword)
      throw new BadRequestException('login or password not found!');
    if (!store.data.is_active)
      throw new BadRequestException('store is not active call admin');
    const payload: IPayload = {
      sub: store.data.id,
      login: store.data.login,
      is_active: store.data.is_active,
      role: store.data.role,
    };
    const access_token = this.jwtService.sign(payload, {
      secret: process.env.ACCESS_TOKEN_KEY,
      expiresIn: '24h',
    });
    const refresh_token = this.jwtService.sign(payload, {
      secret: process.env.REFRESH_TOKEN_KEY,
      expiresIn: '30d',
    });
    const { password, ...storeData } = store.data;
    this.writeToCookie(refresh_token, res);
    return { access_token, refresh_token, store: storeData };
  }

  async findOne(id: number) {
    const store = await this.storeService.findOne(id);
    if (!store) throw new BadRequestException('store not found');
    return { status_code: 200, message: 'success', data: store };
  }

  async refreshToken(refresh_token: string) {
    let data: IPayload;
    try {
      data = await this.jwtService.verifyAsync(refresh_token, {
        secret: process.env.REFRESH_TOKEN_KEY,
      });
    } catch (error) {
      throw new BadRequestException('Invalid refresh token');
    }
    await this.storeService.findOne(data.sub);
    const payload: IPayload = {
      sub: data.sub,
      login: data.login,
      is_active: data.is_active,
      role: data.role,
    };
    let access_token: string;
    try {
      access_token = await this.jwtService.signAsync(payload, {
        secret: process.env.ACCESS_TOKEN_KEY,
        expiresIn: '24h',
      });
    } catch (error) {
      throw new BadRequestException('Error on generate access token');
    }
    return {
      status_code: 200,
      message: 'success',
      data: {
        token: access_token,
        expire: config.ACCESS_TOKEN_TIME,
      },
    };
  }

  async logout(refresh_token: string, res: Response) {
    let data: IPayload;
    try {
      data = await this.jwtService.verifyAsync(refresh_token, {
        secret: process.env.REFRESH_TOKEN_KEY,
      });
    } catch (error) {
      throw new BadRequestException('Invalid refresh token');
    }

    // Store ni olish
    const store = await this.storeService.findOne(data.sub);
    if (!store) throw new BadRequestException('store not found');

    // Faqat is_active ni o‘zgartirish
    await this.storeService.update(store.data.id, {
      is_active: false,
    } as any);

    res.clearCookie('refresh_token_store', { httpOnly: true, path: '/' });

    return { status_code: 200, message: 'success', data: {} };
  }

  private async writeToCookie(refresh_token: string, res: Response) {
    try {
      res.cookie('refresh_token_store', refresh_token, {
        maxAge: 15 * 24 * 60 * 60 * 1000,
        httpOnly: true,
      });
    } catch (error) {
      throw new BadRequestException(`Error on write to cookie: ${error}`);
    }
  }
}
