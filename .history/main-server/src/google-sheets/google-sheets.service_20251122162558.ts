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

  formatForVMix(values: any[][]) {
    const header = values.find((row) => row.some((c) => c));
    const headerIndex = values.indexOf(header);
    const rows = values.slice(headerIndex + 1);

    const mapped = rows
      .filter((r) => r.length)
      .map((r) => {
        const obj = {};
        header.forEach((h, i) => (obj[h] = r[i] ?? ''));
        return obj;
      });

    return { data: mapped };
  }
}
