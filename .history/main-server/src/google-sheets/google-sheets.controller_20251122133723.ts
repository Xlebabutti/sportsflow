import {
  Controller,
  Get,
  Query,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { GoogleSheetsService } from './google-sheets.service';

@Controller('google-sheets')
export class GoogleSheetsController {
  constructor(private readonly googleSheetsService: GoogleSheetsService) {}

  @Get('range')
  async getRange(
    @Query('spreadsheetId') spreadsheetId: string,
    @Query('sheetName') sheetName: string,
    @Query('range') range: string,
  ) {
    try {
      return await this.googleSheetsService.findAll(
        spreadsheetId,
        sheetName,
        range,
      );
    } catch (e) {
      throw e instanceof HttpException
        ? e
        : new HttpException(e.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Get('values')
  async getValues(
    @Query('spreadsheetId') spreadsheetId: string,
    @Query('range') range: string,
  ) {
    try {
      return await this.googleSheetsService.getValues(spreadsheetId, range);
    } catch (e) {
      throw e instanceof HttpException
        ? e
        : new HttpException(e.message, HttpStatus.BAD_REQUEST);
    }
  }
}
