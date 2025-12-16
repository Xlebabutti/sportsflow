import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class GetValuesDto {
  @ApiProperty({ example: '1ABCD12345', description: 'ID Google Spreadsheet' })
  @IsString()
  @IsNotEmpty()
  spreadsheetId: string;

  @ApiProperty({ example: 'Sheet1!A1:C10', description: 'Полный диапазон' })
  @IsString()
  @IsNotEmpty()
  range: string;
}
