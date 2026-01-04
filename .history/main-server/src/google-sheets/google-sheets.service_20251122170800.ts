import { Inject, Injectable, Logger } from '@nestjs/common';
import { google, sheets_v4 } from 'googleapis';
import type { ConfigType } from '@nestjs/config';
import googleSheetsConfig from 'src/config/google-sheets.config';
import chalk from 'chalk';

@Injectable()
export class GoogleSheetsService {
  private readonly logger = new Logger(GoogleSheetsService.name);
  private sheets: sheets_v4.Sheets;
  private data: any[] = [];
  private lastRawData: string = '';
  private intervalRef: NodeJS.Timer;
  private updateFrequency = 1000; // по умолчанию 1 секунда

  private spreadsheetId = process.env.GOOGLE_SHEET_ID;
  private range = process.env.GOOGLE_SHEET_RANGE;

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
    this.logger.log(chalk.green('Google Sheets: авторизация успешна'));
  }

  private async fetchData() {
    try {
      if (!this.spreadsheetId || !this.range) {
        this.logger.warn(
          chalk.yellow('Google Sheets: ID таблицы или диапазон не задан'),
        );
        return;
      }

      const response = await this.sheets.spreadsheets.values.get({
        spreadsheetId: this.spreadsheetId,
        range: this.range,
      });

      const values = response.data.values || [];
      const rawString = JSON.stringify(values);

      if (rawString !== this.lastRawData) {
        const headers = values[2] || values[0] || [];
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

        this.lastRawData = rawString;
        this.logger.log(
          chalk.cyan(
            `Google Sheets: данные обновлены, ${this.data.length} участников`,
          ),
        );
      }
    } catch (e) {
      this.logger.error(
        chalk.red(`Google Sheets: ошибка при загрузке данных - ${e.message}`),
      );
    }
  }

  private startAutoUpdate() {
    if (this.intervalRef) clearInterval(this.intervalRef);

    this.intervalRef = setInterval(
      () => this.fetchData(),
      this.updateFrequency,
    );
    this.logger.log(
      chalk.blue(
        `Автообновление данных запущено каждые ${this.updateFrequency}ms`,
      ),
    );
  }

  setUpdateFrequency(ms: number) {
    this.updateFrequency = ms;
    this.logger.log(chalk.magenta(`Частота обновления изменена на ${ms}ms`));
    this.startAutoUpdate();
  }

  setSpreadsheet(spreadsheetId: string, range: string) {
    this.spreadsheetId = spreadsheetId;
    this.range = range;
    this.logger.log(
      chalk.magenta(
        `Таблица установлена: ${spreadsheetId}, диапазон: ${range}`,
      ),
    );
    this.fetchData();
  }

  getVmixData() {
    return { data: this.data };
  }

  filterByDisciplineAndRank(discipline: string, rank: string) {
    this.data = this.data.filter(
      (row) => row['ДИСЦИПЛИНА'] === discipline && row['РАЗРЯД'] === rank,
    );
    this.logger.log(
      chalk.yellow(`Фильтр: Дисциплина=${discipline}, Разряд=${rank}`),
    );
    return { data: this.data };
  }

  sortByScoreDescending() {
    this.data.sort(
      (a, b) =>
        parseFloat(b['ИТОГОВЫЙ БАЛЛ'] || 0) -
        parseFloat(a['ИТОГОВЫЙ БАЛЛ'] || 0),
    );
    this.logger.log(chalk.yellow('Сортировка по итоговому баллу (убывание)'));
    return { data: this.data };
  }

  filterByField(field: string, value: string) {
    this.data = this.data.filter((row) => row[field] === value);
    this.logger.log(chalk.yellow(`Фильтр: ${field} = ${value}`));
    return { data: this.data };
  }

  async reset() {
    return this.fetchData();
  }
}
