import { NextRequest, NextResponse } from 'next/server';
import { readSheet } from '@/lib/google-sheets';

// export const runtime = 'edge';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const spreadsheetId = searchParams.get('spreadsheetId');
    const range = searchParams.get('range') || 'A1:Z100';

    if (!spreadsheetId) {
      return NextResponse.json(
        { error: 'Spreadsheet ID is required' },
        { status: 400 }
      );
    }

    const data = await readSheet(spreadsheetId, range);
    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error('Error in sheets/read route:', error);
    return NextResponse.json(
      { error: 'Failed to read sheet data' },
      { status: 500 }
    );
  }
}