import { Module } from '@nestjs/common';
import { GoogleSheetsService } from './google-sheets.service';
import { GoogleSheetsController } from './google-sheets.controller';
import { ConfigModule } from '@nestjs/config';
import googleSheetsConfig from '../config/google-sheets.config';

@Module({
  imports: [
    ConfigModule.forFeature(googleSheetsConfig), // <<< ВАЖНО!
  ],
  controllers: [GoogleSheetsController],
  providers: [GoogleSheetsService],
  exports: [GoogleSheetsService],
})
export class GoogleSheetsModule {}
