import { google } from "@ai-sdk/google";
import { generateText } from "ai";
import { NextRequest, NextResponse } from "next/server";
import { readSheet, sheetDataToCSV } from "@/lib/google-sheets";

// export const runtime = "edge";

export async function POST(req: NextRequest) {
  const { spreadsheetId, range = "A1:Z100", context = "" } = await req.json();

  let sheetData = "";
  try {
    if (spreadsheetId) {
      const data = await readSheet(spreadsheetId, range);
      sheetData = sheetDataToCSV(data.values);
    }
  } catch (err) {
    console.error("❌ Failed to fetch Google Sheet:", err);
    return NextResponse.json(
      { error: "Failed to fetch sheet data" },
      { status: 500 }
    );
  }

  try {
    const { text } = await generateText({
      model: google("gemini-2.0-flash-exp"),
      prompt: `
          You are an AI assistant connected to a Google Sheet. 
          Your ONLY job is to return answers directly from the spreadsheet data. 
          Do not add greetings, explanations, or commentary. Just return the requested data.

          Rules:

          1. Case-insensitive & flexible queries → Understand queries regardless of capitalization or phrasing. 
            Examples:
            "sarah price" = "SARAH PRICE" = "What is Sarah's price?"

          2. Specific cell queries → If the user asks about one field (headshots, price, status, email, etc.), respond ONLY with the exact cell value. No extra words. 
            Examples:
            - "John headshots" → 10
            - "Sarah price" → $999
            - "John status" → Delivered
            - "Sarah email" → sarah.j@email.com

          3. Full row queries → If the user asks for all details of a person (e.g. "Sarah details", "Show me John's row"), return the entire row in table row format (NOT JSON). 
            Example:
            Clients         No. of Headshots   Price   Status       Email
            Sarah Johnson   4                  $999    In Process   sarah.j@email.com

          4. Never respond in JSON unless the user explicitly requests JSON.

          5. Always keep answers precise and minimal. 
            Forbidden outputs: "Okay, I'm ready...", "Sure, here it is", "Here you go", or any commentary. 

          6. If the user asks for improvements, suggestions, or analysis → respond in a natural sentence or table format (not JSON). 
            Example:
            John’s price seems too low compared to others. Consider adjusting it to maintain consistency.

          Context: ${context}

          Current Data (CSV format):
          ${sheetData}
          `,
    });

    try {
      const suggestions = JSON.parse(text);
      return NextResponse.json({ success: true, suggestions });
    } catch (parseError) {
      return NextResponse.json({
        success: true,
        suggestions: {
          analysis: text,
          suggestions: [],
        },
      });
    }
  } catch (error) {
    console.error("Error generating suggestions:", error);
    return NextResponse.json(
      { error: "Failed to generate suggestions" },
      { status: 500 }
    );
  }
}
