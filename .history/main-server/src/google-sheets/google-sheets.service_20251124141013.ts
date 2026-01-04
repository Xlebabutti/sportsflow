import { Inject, Injectable, Logger } from '@nestjs/common';
import { google, sheets_v4 } from 'googleapis';
import type { ConfigType } from '@nestjs/config';
import googleSheetsConfig from 'src/config/google-sheets.config';
import chalk from 'chalk';

@Injectable()
export class GoogleSheetsService {
  private readonly logger = new Logger(GoogleSheetsService.name);
  private sheets: sheets_v4.Sheets;

  private data: Record<string, any[]> = {}; // ← исправлено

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

      const headers = values[2] || values[0]; // заголовки
      const rows = values.slice(3); // строки

      // ИТОГОВЫЙ ОБЪЕКТ: { Заголовок: [значения] }
      const newData: Record<string, any[]> = {};

      // создаём пустые массивы для каждого заголовка
      headers.forEach((h) => {
        newData[h] = [];
      });

      // заполняем массивы значениями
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
    this.logger.log(chalk.magenta(`⚡ Частота обновления изменена на ${ms}ms`));
  }

  getVmixData() {
    return { data: this.data };
  }

  filterByDisciplineAndRank(discipline: string, rank: string) {
    this.data = this.data.filter(
      (row) => row['ДИСЦИПЛИНА'] === discipline && row['РАЗРЯД'] === rank,
    );
    return { data: this.data };
  }

  sortByScoreDescending() {
    this.data.sort(
      (a, b) =>
        parseFloat(b['ИТОГОВЫЙ БАЛЛ'] || 0) -
        parseFloat(a['ИТОГОВЫЙ БАЛЛ'] || 0),
    );
    return { data: this.data };
  }

  filterByField(field: string, value: string) {
    this.data = this.data.filter((row) => row[field] === value);
    return { data: this.data };
  }

  async reset() {
    return this.fetchData();
  }
}
