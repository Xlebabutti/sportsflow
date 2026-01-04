import { Inject, Injectable, Logger } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { google, sheets_v4 } from 'googleapis';
import googleSheetsConfig from 'src/config/google-sheets.config';

@Injectable()
export class GoogleSheetsService {
  private sheets: sheets_v4.Sheets;

  constructor(
    @Inject(googleSheetsConfig.KEY)
    private readonly logger = new Logger(GoogleSheetsService.name),
    private readonly configService: ConfigType<typeof googleSheetsConfig>,
  ) {
    this.auth();
  }

  private auth() {
    const auth = new google.auth.GoogleAuth({
      credentials: {
        private_key: this.configService.google.privateKey,
        client_email: this.configService.google.clientEmail,
      },
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });
    const sheets = google.sheets({ version: 'v4', auth });
    this.sheets = sheets;
  }
}
