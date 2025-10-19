import { google } from "googleapis";

const SCOPES = ["https://www.googleapis.com/auth/spreadsheets"];

export interface SheetData {
  range: string;
  values: string[][];
}

// Functional approach for Google Sheets operations
export const createGoogleSheetsAuth = () => {
  return new google.auth.GoogleAuth({
    credentials: {
      client_email: process.env.GOOGLE_SHEETS_CLIENT_EMAIL,
      private_key: process.env.GOOGLE_SHEETS_PRIVATE_KEY?.replace(/\\n/g, "\n"),
    },
    scopes: SCOPES,
  });
};

export const readSheet = async (
  spreadsheetId: string,
  range: string
): Promise<SheetData> => {
  try {
    const auth = createGoogleSheetsAuth();
    const sheets = google.sheets({ version: "v4", auth });

    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range,
    });

    return {
      range,
      values: response.data.values || [],
    };
  } catch (error) {
    console.error("Error reading sheet:", error);
    throw new Error("Failed to read sheet data");
  }
};

export const updateSheet = async (
  spreadsheetId: string,
  range: string,
  values: string[][]
): Promise<void> => {
  try {
    const auth = createGoogleSheetsAuth();
    const sheets = google.sheets({ version: "v4", auth });

    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range,
      valueInputOption: "RAW",
      requestBody: {
        values,
      },
    });
  } catch (error) {
    console.error("Error updating sheet:", error);
    throw new Error("Failed to update sheet data");
  }
};

export const appendToSheet = async (
  spreadsheetId: string,
  range: string,
  values: string[][]
): Promise<void> => {
  try {
    const auth = createGoogleSheetsAuth();
    const sheets = google.sheets({ version: "v4", auth });

    await sheets.spreadsheets.values.append({
      spreadsheetId,
      range,
      valueInputOption: "RAW",
      requestBody: {
        values,
      },
    });
  } catch (error) {
    console.error("Error appending to sheet:", error);
    throw new Error("Failed to append to sheet");
  }
};

// Utility function to convert sheet data to CSV format
export const sheetDataToCSV = (data: string[][]): string => {
  return data.map((row) => row.join(",")).join("\n");
};
