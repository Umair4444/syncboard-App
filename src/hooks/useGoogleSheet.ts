import { useState, useEffect, useCallback } from "react";
import Papa from "papaparse";

export interface ClientData {
  Clients: string;
  "No. of Headshots": string;
  Price: string;
  Status: string;
  Email: string;
}

export function useGoogleSheets(csvUrl: string) {
  const [data, setData] = useState<ClientData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(csvUrl);
      if (!response.ok) {
        throw new Error("Failed to fetch data from Google Sheets");
      }

      const csvText = await response.text();

      Papa.parse(csvText, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          setData(results.data as ClientData[]);
          setLoading(false);
        },
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
      setLoading(false);
    }
  }, [csvUrl]); // ✅ depends only on csvUrl

  useEffect(() => {
    fetchData();
  }, [fetchData]); // ✅ safe to add here

  return {
    data,
    loading,
    error,
    refetch: fetchData,
  };
}
