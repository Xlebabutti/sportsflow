import {
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  Logger,
} from '@nestjs/common';
import { google, sheets_v4 } from 'googleapis';
import type { ConfigType } from '@nestjs/config';
import googleSheetsConfig from 'src/config/google-sheets.config';

@Injectable()
export class GoogleSheetsService {
  private readonly logger = new Logger(GoogleSheetsService.name);
  private sheets: sheets_v4.Sheets;

  constructor(
    @Inject(googleSheetsConfig.KEY)
    private readonly config: ConfigType<typeof googleSheetsConfig>,
  ) {
    this.auth();
  }

  private auth() {
    const auth = new google.auth.GoogleAuth({
      credentials: {
        private_key: this.config.google.privateKey,
        client_email: this.config.google.clientEmail,
      },
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });

    this.sheets = google.sheets({ version: 'v4', auth });

    this.logger.log('Google Sheets успешная авторизация');
  }

  async findAll(
    spreadSheetId: string,
    sheetName: string,
    range: string,
  ): Promise<string[][]> {
    try {
      if (!spreadSheetId)
        throw new HttpException(
          'spreadSheetId is required',
          HttpStatus.BAD_REQUEST,
        );
      if (!sheetName)
        throw new HttpException(
          'sheetName is required',
          HttpStatus.BAD_REQUEST,
        );
      if (!range)
        throw new HttpException('range is required', HttpStatus.BAD_REQUEST);

      const result = await this.sheets.spreadsheets.values.get({
        spreadsheetId: spreadSheetId,
        range: `${sheetName}!${range}`,
      });

      if (result?.data?.values.length === 0) {
        throw new HttpException(
          'NOT FOUND DATA IN THAT RANGE',
          HttpStatus.NOT_FOUND,
        );
      }

      return result.data.values;
    } catch (e) {
      console.log({ error: e.message });
      if (e instanceof HttpException) {
        throw e;
      }
      throw new HttpException(e.message, HttpStatus.BAD_REQUEST);
    }
  }

  async getValues(spreadsheetId: string, range: string) {
    const result = await this.sheets.spreadsheets.values.get({
      spreadsheetId,
      range,
    });

    this.logger.log('Google Sheets получили значение');

    return result.data.values;
  }
}
