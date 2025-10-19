export interface SheetAction {
  action: 'update' | 'append';
  range: string;
  values: string[][];
}

export interface SheetResponse {
  data?: string[][];
  success?: boolean;
  result?: any;
  error?: string;
}

export interface SheetCell {
  value: string;
  rowIndex: number;
  colIndex: number;
}

export interface GoogleSheetsConfig {
  spreadsheetId: string;
  range: string;
}