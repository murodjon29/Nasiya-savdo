import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { StoreModule } from '../store/store.module';
import { JwtModule } from '@nestjs/jwt';
import { BcryptManage } from 'src/infrastructure/lib/bcrypt';

@Module({
  imports: [
    StoreModule,
    JwtModule.register({ global: true })
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    BcryptManage
  ],
})
export class AuthModule {}
