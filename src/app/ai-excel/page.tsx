"use client";

import React, { useState, useCallback } from "react";
import { SheetDataTable } from "@/components/SheetDataTable";
// import { AIChatPanel } from "@/components/AIChatPanel";
import { AISuggestionsPanel } from "@/components/AISuggestionsPanel";

export default function HomePage() {
  const [spreadsheetId, setSpreadsheetId] = useState("");
  const [range, setRange] = useState("A1:Z100");
  const [sheetData, setSheetData] = useState<string[][]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadSheetData = async () => {
    if (!spreadsheetId.trim()) {
      setError("Please enter a spreadsheet ID");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `/api/sheets/read?spreadsheetId=${encodeURIComponent(
          spreadsheetId
        )}&range=${encodeURIComponent(range)}`
      );

      const result = await response.json();
      if (result.success) {
        setSheetData(result.data.values || []);
      } else {
        setError(result.error || "Failed to load data");
      }
    } catch (err) {
      setError("Error loading sheet data");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCellEdit = useCallback(
    (rowIndex: number, colIndex: number, value: string) => {
      setSheetData((prev) => {
        const newData = [...prev];
        if (!newData[rowIndex]) newData[rowIndex] = [];
        newData[rowIndex] = [...newData[rowIndex]];
        newData[rowIndex][colIndex] = value;
        return newData;
      });
    },
    []
  );

  const saveChanges = async () => {
    if (!spreadsheetId.trim() || !sheetData.length) return;

    setLoading(true);
    try {
      const response = await fetch("/api/sheets/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          spreadsheetId,
          range,
          values: sheetData,
        }),
      });

      const result = await response.json();
      if (result.success) {
        alert("Changes saved successfully!");
      } else {
        setError(result.error || "Failed to save changes");
      }
    } catch (err) {
      setError("Error saving changes");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const applySuggestion = (suggestion: any) => {
    if (suggestion.newValues) {
      setSheetData(suggestion.newValues);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8 text-black">
      <div className="max-w-7xl mx-auto px-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          Google Sheets AI Integration
        </h1>

        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Sheet Configuration</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                Spreadsheet ID
              </label>
              <input
                type="text"
                value={spreadsheetId}
                onChange={(e) => setSpreadsheetId(e.target.value)}
                placeholder="Enter Google Sheets ID"
                className="w-full p-3 border rounded-lg focus:outline-none text-black focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Range</label>
              <input
                type="text"
                value={range}
                onChange={(e) => setRange(e.target.value)}
                placeholder="A1:Z100"
                className="w-full p-3 border rounded-lg focus:outline-none text-black focus:border-blue-500"
              />
            </div>

            <div className="flex items-end">
              <button
                onClick={loadSheetData}
                disabled={loading}
                className="w-full px-4 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50"
              >
                {loading ? "Loading..." : "Load Data"}
              </button>
            </div>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-100 border border-red-300 text-red-700 rounded">
              {error}
            </div>
          )}

          {sheetData.length > 0 && (
            <div className="mb-4 text-black">
              <button
                onClick={saveChanges}
                disabled={loading}
                className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50"
              >
                Save Changes
              </button>
            </div>
          )}
        </div>

        {sheetData.length > 0 && (
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div className="xl:col-span-2">
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h2 className="text-xl font-semibold mb-4">Sheet Data</h2>
                <SheetDataTable
                  data={sheetData}
                  onCellEdit={handleCellEdit}
                  editable={true}
                />
              </div>
            </div>

            <div className="space-y-6">
              {/* <AIChatPanel spreadsheetId={spreadsheetId} range={range} /> */}

              <AISuggestionsPanel
                spreadsheetId={spreadsheetId}
                range={range}
                onApplySuggestion={applySuggestion}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
