import { Injectable, Logger } from '@nestjs/common';
import { google, sheets_v4 } from 'googleapis';
import type { ConfigType } from '@nestjs/config';
import googleSheetsConfig from 'src/config/google-sheets.config';
import crypto from 'crypto';
import chalk from 'chalk';

@Injectable()
export class GoogleSheetsService {
  private readonly logger = new Logger(GoogleSheetsService.name);
  private sheets: sheets_v4.Sheets;
  private data: any[] = [];
  private lastHash = '';

  // Настройки по умолчанию
  private spreadsheetId: string;
  private range: string;
  private intervalMs = 1000; // обновление каждые 1 сек

  private intervalRef: NodeJS.Timer;

  constructor(private readonly config: ConfigType<typeof googleSheetsConfig>) {
    this.spreadsheetId = process.env.GOOGLE_SHEET_ID || '';
    this.range = process.env.GOOGLE_SHEET_RANGE || '';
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

  /** Устанавливаем новые параметры таблицы и диапазона */
  setConfig(spreadsheetId: string, range: string, intervalMs?: number) {
    this.spreadsheetId = spreadsheetId;
    this.range = range;
    if (intervalMs) this.intervalMs = intervalMs;

    this.logger.log(
      chalk.blue(
        `🔧 Конфигурация обновлена: spreadsheetId=${spreadsheetId}, range=${range}, interval=${this.intervalMs}ms`,
      ),
    );

    // Перезапускаем автообновление
    this.stopAutoUpdate();
    this.startAutoUpdate();
  }

  /** Автоматическое обновление данных */
  private startAutoUpdate() {
    if (!this.spreadsheetId || !this.range) return;

    this.logger.log(
      chalk.yellow(
        `⏱ Автообновление данных каждые ${this.intervalMs}ms запущено`,
      ),
    );

    this.intervalRef = setInterval(async () => {
      try {
        await this.loadData();
      } catch (e) {
        this.logger.error(
          chalk.red('❌ Ошибка при автообновлении Google Sheets:'),
          e.message,
        );
      }
    }, this.intervalMs);
  }

  private stopAutoUpdate() {
    if (this.intervalRef) clearInterval(this.intervalRef);
  }

  /** Генерация хеша данных для проверки изменений */
  private getHash(data: any[]) {
    return crypto.createHash('md5').update(JSON.stringify(data)).digest('hex');
  }

  /** Загрузка данных с Google Sheets */
  async loadData(): Promise<any[]> {
    if (!this.spreadsheetId || !this.range) {
      this.logger.warn(chalk.red('⚠ spreadsheetId или range не установлен'));
      return [];
    }

    const response = await this.sheets.spreadsheets.values.get({
      spreadsheetId: this.spreadsheetId,
      range: this.range,
    });

    const values = response.data.values || [];
    if (values.length === 0) {
      this.logger.warn(chalk.red('⚠ Google Sheets: пустой диапазон'));
      return [];
    }

    const headers = values[2] || values[0];
    const rows = values.slice(3);

    const newData = rows
      .filter((row) => row.length > 1)
      .map((row) => {
        const obj: Record<string, string | number> = {};
        headers.forEach((h, i) => {
          obj[h] = row[i] ?? '';
        });
        return obj;
      });

    const newHash = this.getHash(newData);
    if (newHash === this.lastHash) {
      // Данные не изменились
      return this.data;
    }

    this.lastHash = newHash;
    this.data = newData;
    this.logger.log(
      chalk.green(
        `✅ Google Sheets: данные обновлены (${this.data.length} участников)`,
      ),
    );
    return this.data;
  }

  /** Получение текущих данных для vMix */
  getVmixData() {
    return { data: this.data };
  }

  /** Фильтр по дисциплине и разряду */
  filterByDisciplineAndRank(discipline: string, rank: string) {
    this.data = this.data.filter(
      (row) => row['ДИСЦИПЛИНА'] === discipline && row['РАЗРЯД'] === rank,
    );
    this.logger.log(
      chalk.cyan(
        `🎯 Фильтр применен: ДИСЦИПЛИНА=${discipline}, РАЗРЯД=${rank}`,
      ),
    );
    return { data: this.data };
  }

  /** Сортировка по итоговому баллу по убыванию */
  sortByScoreDescending() {
    this.data.sort(
      (a, b) =>
        parseFloat(b['ИТОГОВЫЙ БАЛЛ'] || 0) -
        parseFloat(a['ИТОГОВЫЙ БАЛЛ'] || 0),
    );
    this.logger.log(
      chalk.magenta('📊 Данные отсортированы по убыванию итогового балла'),
    );
    return { data: this.data };
  }

  /** Фильтр по любому полю */
  filterByField(field: string, value: string) {
    this.data = this.data.filter((row) => row[field] === value);
    this.logger.log(chalk.yellow(`🔍 Фильтр применен: ${field}=${value}`));
    return { data: this.data };
  }

  /** Полный сброс и загрузка новых данных */
  async reset(spreadsheetId?: string, range?: string) {
    if (spreadsheetId) this.spreadsheetId = spreadsheetId;
    if (range) this.range = range;
    this.logger.log(chalk.blue('🔄 Сброс данных и повторная загрузка таблицы'));
    return this.loadData();
  }
}
