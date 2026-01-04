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
GoogleAuth;
