import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { config } from 'src/config';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join, resolve } from 'path';
import { CacheModule } from '@nestjs/cache-manager';
import { JwtModule } from '@nestjs/jwt';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { AdminModule } from './admin/admin.module';
import { AuthModule } from './auth/auth.module';
import { StoreModule } from './store/store.module';
import { SampleMassagesModule } from './sample_massages/sample_massages.module';
import { PhoneNumbersModule } from './phone_numbers/phone_numbers.module';
import { PaymentModule } from './payment/payment.module';
import { MessagesModule } from './messages/messages.module';
import { LikesModule } from './likes/likes.module';
import { ImagesOfDebtorsModule } from './images_of_debtors/images_of_debtors.module';
import { ImagesOfDebtsModule } from './images_of_debts/images_of_debts.module';
import { DebtsModule } from './debts/debts.module';
import { DebtorModule } from './debtor/debtor.module';
import { LoggingModule } from 'src/common/logging/logging.module';
import { CurrencyModule } from 'src/api/Currency/currency.module';
import { ActivityInterceptor } from 'src/common/interseptors/activity.interseptor';
import { ActivityModule } from './activity/active.module';
import { ExcelModule } from './excel/excel.module';

// 👇 ActivityInterceptor import qilamiz

@Module({
  imports: [
    // ---------- Database ----------
    TypeOrmModule.forRoot({
      type: 'postgres',
      url: config.DB_URL,
      entities: [join(__dirname, 'core/entity/*.entity.{ts,js}')],
      synchronize: true, // dev uchun true, prod uchun false
      autoLoadEntities: true,
    }),

    // ---------- Rate Limiting ----------
    ThrottlerModule.forRoot({
      throttlers: [
        {
          ttl: 60,
          limit: 10,
        },
      ],
    }),

    // ---------- Static files ----------
    ServeStaticModule.forRoot({
      rootPath: resolve(__dirname, '..', '..', '..', 'uploads'),
      serveRoot: '/api/v1/uploads',
    }),

    // ---------- Global Cache ----------
    CacheModule.register({ isGlobal: true }),

    // ---------- JWT ----------
    JwtModule.register({ global: true }),

    // ---------- Application Modules ----------
    AdminModule,
    AuthModule,
    StoreModule,
    SampleMassagesModule,
    PhoneNumbersModule,
    PaymentModule,
    MessagesModule,
    LikesModule,
    ImagesOfDebtorsModule,
    ImagesOfDebtsModule,
    DebtsModule,
    DebtorModule,
    LoggingModule,
    CurrencyModule,
    ActivityModule,
    ExcelModule,
  ],

  providers: [
    // ---------- Global Guards ----------
    { provide: APP_GUARD, useClass: ThrottlerGuard },

    // ---------- Global Interceptors ----------
    { provide: APP_INTERCEPTOR, useClass: ActivityInterceptor },
  ],
})
export class AppModule {}
