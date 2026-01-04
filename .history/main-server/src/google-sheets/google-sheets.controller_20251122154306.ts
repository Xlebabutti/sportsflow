import {
  Controller,
  Get,
  Query,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { GoogleSheetsService } from './google-sheets.service';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { GetRangeDto } from './dto/get-range.dto';
import { GetValuesDto } from './dto/get-values.dto';

@ApiTags('Google Sheets')
@Controller('google-sheets')
export class GoogleSheetsController {
  constructor(private readonly googleSheetsService: GoogleSheetsService) {}

  @Get('range')
  @ApiOperation({ summary: 'Получить данные по sheetName + range' })
  @ApiResponse({ status: 200, description: 'Данные успешно получены' })
  async getRange(@Query() dto: GetRangeDto) {
    try {
      return await this.googleSheetsService.findAll(
        dto.spreadsheetId,
        dto.sheetName,
        dto.range,
      );
    } catch (e) {
      throw e instanceof HttpException
        ? e
        : new HttpException(e.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Get('values')
  @ApiOperation({ summary: 'Получить данные по полному диапазону' })
  @ApiResponse({ status: 200, description: 'Данные успешно получены' })
  async getValues(@Query() dto: GetValuesDto) {
    try {
      return await this.googleSheetsService.getValues(
        dto.spreadsheetId,
        dto.range,
      );
    } catch (e) {
      throw e instanceof HttpException
        ? e
        : new HttpException(e.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Get('vmix')
  async getVmixData(
    @Query('spreadsheetId') spreadsheetId?: string,
    @Query('range') range?: string,
  ) {
    return this.googleSheetsService.getVmixData(spreadsheetId, range);
  }
}
