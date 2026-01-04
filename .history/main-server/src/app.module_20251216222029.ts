import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { GoogleSheetsModule } from './google-sheets/google-sheets.module';
import googleSheetsConfig from './config/google-sheets.config';
import { ConfigModule } from '@nestjs/config';
import { PrismaService } from './shared/prisma/prisma.service';
import { PrismaModule } from './shared/prisma';

@Module({
  imports: [
    PrismaModule,
    ConfigModule.forRoot({
      isGlobal: true,
      load: [googleSheetsConfig],
    }),
    GoogleSheetsModule,
  ],
  controllers: [AppController],
  providers: [AppService, PrismaService],
})
export class AppModule {}
