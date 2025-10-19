import { google } from "@ai-sdk/google";
import { streamText } from "ai";
import { NextRequest } from "next/server";
import { readSheet, sheetDataToCSV } from '@/lib/google-sheets';

export const runtime = "edge";

export async function POST(req: NextRequest) {
  const { message, spreadsheetId, range = 'A1:Z100' } = await req.json();
  console.log("Received message:", message);

  let sheetData = "";
  try {
    if (spreadsheetId) {
      // Use private sheet via API
      const data = await readSheet(spreadsheetId, range);
      sheetData = sheetDataToCSV(data.values);
      console.log("✅ Private Google Sheet fetched successfully");
    } else {
      // Fallback to public sheet CSV export (your example)
      const res = await fetch(
        "https://docs.google.com/spreadsheets/d/1qahb5AkqPkNDkZzBHdmgWPK5TPPVOWdsaHM1ZF78v48/export?format=csv"
      );
      sheetData = await res.text();
      console.log("✅ Public Google Sheet fetched successfully");
    }
  } catch (err) {
    console.error("❌ Failed to fetch Google Sheet:", err);
    sheetData = "No sheet data available";
  }

  // ✅ Give Gemini both the sheet data + user message
  const { textStream } = streamText({
    model: google("gemini-2.0-flash-exp"),
    prompt: `
You are a data assistant. The user asked: "${message}".

Here is the current Google Sheet data (CSV format):

${sheetData}

Answer the user query based on this sheet data.
If the question cannot be answered with this data, politely say so.
You can also suggest updates, analyze trends, or provide insights about the data.
    `,
  });

  // ✅ Stream response back to client
  return new Response(
    new ReadableStream({
      async start(controller) {
        const encoder = new TextEncoder();
        for await (const textPart of textStream) {
          controller.enqueue(encoder.encode(textPart));
        }
        controller.close();
      },
    }),
    {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    }
  );
}