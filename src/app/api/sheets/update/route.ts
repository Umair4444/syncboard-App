import { NextRequest, NextResponse } from "next/server";
import { updateSheet } from "@/lib/google-sheets";

// export const runtime = "edge";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { spreadsheetId, range, values } = body;

    if (!spreadsheetId || !range || !values) {
      return NextResponse.json(
        { error: "Spreadsheet ID, range, and values are required" },
        { status: 400 }
      );
    }

    await updateSheet(spreadsheetId, range, values);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error in sheets/update route:", error);
    return NextResponse.json(
      { error: "Failed to update sheet data" },
      { status: 500 }
    );
  }
}
