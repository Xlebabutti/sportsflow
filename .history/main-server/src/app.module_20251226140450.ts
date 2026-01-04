import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { GoogleSheetsModule } from './google-sheets/google-sheets.module';
import googleSheetsConfig from './config/google-sheets.config';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './shared/prisma';
import { MatchModule } from './match/match.module';
import { SportsModule } from './sports/sports.module';
import { TestModule } from './test/test.module';

@Module({
  imports: [
    PrismaModule,
    SportsModule,
    ConfigModule.forRoot({
      isGlobal: true,
      load: [googleSheetsConfig],
    }),
    GoogleSheetsModule,
    MatchModule,
    TestModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
