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

  // Значения по умолчанию (можно вынести в .env)
  private defaultSpreadsheetId = '1lYB8s6F8U4n3l6uK6jK4r1fUb3YqR4oLWg7PZDy5rv0';
  private defaultRange = 'A1:Z500';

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

    this.logger.log('Google Sheets: успешная авторизация');
  }

  private ensureParams(params: Record<string, any>) {
    for (const [key, value] of Object.entries(params)) {
      if (!value) {
        throw new HttpException(`${key} is required`, HttpStatus.BAD_REQUEST);
      }
    }
  }

  async findAll(
    spreadSheetId: string,
    sheetName: string,
    range: string,
  ): Promise<string[][]> {
    this.ensureParams({ spreadSheetId, sheetName, range });

    try {
      const response = await this.sheets.spreadsheets.values.get({
        spreadsheetId: spreadSheetId,
        range: `${sheetName}!${range}`,
      });

      const values = response.data.values;

      if (!values || values.length === 0) {
        throw new HttpException(
          'NOT FOUND DATA IN THAT RANGE',
          HttpStatus.NOT_FOUND,
        );
      }

      this.logger.log('Google Sheets: данные найдены');
      return values;
    } catch (e) {
      this.logger.error('Ошибка Google Sheets', e.message);

      if (e instanceof HttpException) throw e;

      throw new HttpException(
        e?.message || 'Google Sheets error',
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  async getValues(spreadsheetId: string, range: string): Promise<string[][]> {
    this.ensureParams({ spreadsheetId, range });

    try {
      const response = await this.sheets.spreadsheets.values.get({
        spreadsheetId,
        range,
      });

      const values = response.data.values || [];

      this.logger.log('Google Sheets: получили значения');
      return values;
    } catch (e) {
      this.logger.error('Ошибка Google Sheets', e.message);

      throw new HttpException(
        e?.message || 'Google Sheets error',
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  // -----------------------------------------
  //          🔥 Форматирование для VMix
  // -----------------------------------------
  formatForVMix(values: string[][]) {
    if (!values.length) return { data: [] };

    const headers = values[2] || values[0]; // У тебя заголовки в 3-й строке
    const rows = values.slice(3); // Данные начинаются после заголовков

    const formatted = rows
      .filter((row) => row.length > 1) // убрать пустые
      .map((row) => {
        const obj: Record<string, string> = {};
        headers.forEach((h, i) => {
          obj[h] = row[i] ?? '';
        });
        return obj;
      });

    return { data: formatted };
  }

  // -----------------------------------------
  //          🔥 Метод для VMix
  // -----------------------------------------
  async getVmixData(
    spreadsheetId?: string,
    range?: string,
  ): Promise<{ data: any[] }> {
    const sheetId = spreadsheetId || this.defaultSpreadsheetId;
    const sheetRange = range || this.defaultRange;

    const values = await this.getValues(sheetId, sheetRange);

    return this.formatForVMix(values);
  }
}
