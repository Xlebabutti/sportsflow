import { Inject, Injectable, Logger } from '@nestjs/common';
import { google, sheets_v4 } from 'googleapis';
import type { ConfigType } from '@nestjs/config';
import googleSheetsConfig from 'src/config/google-sheets.config';
import chalk from 'chalk';

@Injectable()
export class GoogleSheetsService {
  private readonly logger = new Logger(GoogleSheetsService.name);
  private sheets: sheets_v4.Sheets;

  // ТЕПЕРЬ ЭТО ОБЪЕКТ МАССИВОВ
  private data: Record<string, any[]> = {};

  private intervalRef?: NodeJS.Timeout;

  private spreadsheetId = process.env.GOOGLE_SHEETS_SPREADSHEET_ID;
  private range = process.env.GOOGLE_SHEETS_RANGE;
  private updateFrequency = 1000;

  constructor(
    @Inject(googleSheetsConfig.KEY)
    private readonly config: ConfigType<typeof googleSheetsConfig>,
  ) {
    this.auth();
    this.startAutoUpdate();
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
    this.logger.log(chalk.green('✅ Google Sheets: авторизация успешна'));
  }

  private async fetchData() {
    try {
      if (!this.spreadsheetId || !this.range) return;

      const response = await this.sheets.spreadsheets.values.get({
        spreadsheetId: this.spreadsheetId,
        range: this.range,
      });

      const values = response.data.values || [];
      if (!values.length) return;

      const headers = values[2] || values[0];
      const rows = values.slice(3);

      const newData: Record<string, any[]> = {};

      headers.forEach((h) => (newData[h] = []));

      rows.forEach((row) => {
        if (row.length > 1) {
          headers.forEach((h, i) => {
            newData[h].push(row[i] ?? '');
          });
        }
      });

      if (JSON.stringify(this.data) !== JSON.stringify(newData)) {
        this.data = newData;
        this.logger.log(
          chalk.blueBright(
            `🔄 Google Sheets: данные обновлены, ${rows.length} участников`,
          ),
        );
      }
    } catch (e: any) {
      this.logger.error(chalk.red('❌ Ошибка Google Sheets'), e.message);
    }
  }

  private startAutoUpdate() {
    if (this.intervalRef) clearInterval(this.intervalRef);
    this.intervalRef = setInterval(
      () => this.fetchData(),
      this.updateFrequency,
    );
    this.logger.log(
      chalk.yellow(`⏱ Автообновление каждые ${this.updateFrequency}ms`),
    );
  }

  setUpdateFrequency(ms: number) {
    this.updateFrequency = ms;
    this.startAutoUpdate();
  }

  getVmixData() {
    return { data: this.data };
  }

  /**
   * 🔍 ФИЛЬТР: дисциплина + разряд
   */
  filterByDisciplineAndRank(discipline: string, rank: string) {
    const d = this.data;

    if (!d['ДИСЦИПЛИНА'] || !d['РАЗРЯД']) return { data: {} };

    // Индексы подходящих строк
    const indexes = d['ДИСЦИПЛИНА']
      .map((v, i) => (v === discipline && d['РАЗРЯД'][i] === rank ? i : -1))
      .filter((i) => i !== -1);

    // Формируем новый объект массивов
    const filtered: Record<string, any[]> = {};
    Object.keys(d).forEach((key) => {
      filtered[key] = indexes.map((i) => d[key][i]);
    });

    return { data: filtered };
  }

  /**
   * 🔽 СОРТИРОВКА по ИТОГОВЫЙ БАЛЛ (DESC)
   */
  sortByScoreDescending() {
    const d = this.data;
    const scores = d['ИТОГОВЫЙ БАЛЛ']?.map((s) => parseFloat(s) || 0) || [];

    // Массив индексов
    const indexes = scores
      .map((_, i) => i)
      .sort((a, b) => scores[b] - scores[a]);

    const sorted: Record<string, any[]> = {};
    Object.keys(d).forEach((key) => {
      sorted[key] = indexes.map((i) => d[key][i]);
    });

    return { data: sorted };
  }

  /**
   * 🔍 Универсальный фильтр по любому столбцу
   */
  filterByField(field: string, value: string) {
    const d = this.data;

    if (!d[field]) return { data: {} };

    const indexes = d[field]
      .map((v, i) => (v === value ? i : -1))
      .filter((i) => i !== -1);

    const filtered: Record<string, any[]> = {};
    Object.keys(d).forEach((key) => {
      filtered[key] = indexes.map((i) => d[key][i]);
    });

    return { data: filtered };
  }

  async reset() {
    return this.fetchData();
  }
}
