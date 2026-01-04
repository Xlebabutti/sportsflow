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

  // Хранилище данных
  private data: any[] = [];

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
    this.logger.log('Google Sheets: авторизация успешна');
  }

  // Получение и хранение данных из Google Sheets
  async loadData(spreadsheetId: string, range: string) {
    const response = await this.sheets.spreadsheets.values.get({
      spreadsheetId,
      range,
    });

    const values = response.data.values || [];
    const headers = values[2] || values[0];
    const rows = values.slice(3);

    this.data = rows
      .filter((row) => row.length > 1)
      .map((row) => {
        const obj: Record<string, string | number> = {};
        headers.forEach((h, i) => {
          obj[h] = row[i] ?? '';
        });
        return obj;
      });

    this.logger.log(
      `Google Sheets: данные загружены, ${this.data.length} участников`,
    );
    return this.data;
  }

  // Отдать данные для VMix
  getVmixData() {
    return { data: this.data };
  }

  // ----------------------------------
  // Методы модификации таблицы
  // ----------------------------------

  // Фильтр по дисциплине и разряду
  filterByDisciplineAndRank(discipline: string, rank: string) {
    this.data = this.data.filter(
      (row) => row['ДИСЦИПЛИНА'] === discipline && row['РАЗРЯД'] === rank,
    );
    return { data: this.data };
  }

  // Сортировка по баллам (по убыванию)
  sortByScoreDescending() {
    this.data.sort(
      (a, b) =>
        parseFloat(b['ИТОГОВЫЙ БАЛЛ'] || 0) -
        parseFloat(a['ИТОГОВЫЙ БАЛЛ'] || 0),
    );
    return { data: this.data };
  }

  // Общий фильтр по произвольному ключу
  filterByField(field: string, value: string) {
    this.data = this.data.filter((row) => row[field] === value);
    return { data: this.data };
  }

  // Сбросить данные к исходным
  async reset(spreadsheetId: string, range: string) {
    return this.loadData(spreadsheetId, range);
  }
}
