import { google } from "@ai-sdk/google";
import { streamText } from "ai";
import { NextRequest } from "next/server";

export const runtime = "edge";

export async function POST(req: NextRequest) {
  const { message } = await req.json();
  console.log("Received message:", message);

  let sheetData = "";
  try {
    // ✅ Fetch public Google Sheet as CSV
    const res = await fetch(
      "https://docs.google.com/spreadsheets/d/1qahb5AkqPkNDkZzBHdmgWPK5TPPVOWdsaHM1ZF78v48/export?format=csv"
    );
    sheetData = await res.text();
    console.log("✅ Google Sheet fetched successfully");
  } catch (err) {
    console.error("❌ Failed to fetch Google Sheet:", err);
  }

  // ✅ Give Gemini both the sheet data + user message
  const { textStream } = streamText({
    model: google("gemini-2.5-flash"),
    prompt: `
You are a data assistant. The user asked: "${message}".

Here is the current Google Sheet data (CSV format):


${sheetData}

Answer the user query based on this sheet data.
If the question cannot be answered with this data, politely say so.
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
