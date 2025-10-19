import { useState, useCallback } from 'react';
import type { SheetAction, SheetResponse } from '@/types/sheets';

interface UseSheets {
  data: string[][];
  loading: boolean;
  error: string | null;
  fetchData: () => Promise<void>;
  updateCell: (rowIndex: number, colIndex: number, value: string) => Promise<void>;
  addRow: (values: string[]) => Promise<void>;
}

export function useSheets(): UseSheets {
  const [data, setData] = useState<string[][]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async (): Promise<void> => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch('/api/sheets');
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result: SheetResponse = await response.json();
      
      if (result.error) {
        throw new Error(result.error);
      }
      
      setData(result.data || []);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch data';
      setError(errorMessage);
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const updateCell = useCallback(async (rowIndex: number, colIndex: number, value: string): Promise<void> => {
    try {
      setError(null);
      // Convert to A1 notation (A1, B2, etc.)
      const col = String.fromCharCode(65 + colIndex);
      const row = rowIndex + 1;
      const range = `Sheet1!${col}${row}`;
      
      const requestBody: SheetAction = {
        action: 'update',
        range,
        values: [[value]]
      };

      const response = await fetch('/api/sheets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result: SheetResponse = await response.json();
      
      if (result.error) {
        throw new Error(result.error);
      }

      // Update local state
      setData(prevData => {
        const newData = [...prevData];
        if (!newData[rowIndex]) newData[rowIndex] = [];
        newData[rowIndex][colIndex] = value;
        return newData;
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update cell';
      setError(errorMessage);
      console.error('Error updating cell:', err);
      throw err; // Re-throw to handle in component if needed
    }
  }, []);

  const addRow = useCallback(async (values: string[]): Promise<void> => {
    if (!values.some(cell => cell.trim())) {
      return; // Don't add empty rows
    }

    try {
      setError(null);
      const requestBody: SheetAction = {
        action: 'append',
        range: 'Sheet1!A:Z',
        values: [values]
      };

      const response = await fetch('/api/sheets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result: SheetResponse = await response.json();
      
      if (result.error) {
        throw new Error(result.error);
      }

      // Refresh data after adding row
      await fetchData();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to add row';
      setError(errorMessage);
      console.error('Error adding row:', err);
      throw err;
    }
  }, [fetchData]);

  return {
    data,
    loading,
    error,
    fetchData,
    updateCell,
    addRow
  };
}