import { useState, useCallback } from "react";

// Generic type for the webhook response
export function useWebhook<TResponse>() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [response, setResponse] = useState<TResponse | null>(null);

  const callWebhook = useCallback(
    async (url: string, data?: Record<string, unknown>): Promise<TResponse> => {
      setLoading(true);
      setError(null);

      try {
        const res = await fetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
          },
          body: data ? JSON.stringify(data) : undefined,
        });

        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }

        const result = (await res.json()) as TResponse;
        setResponse(result);
        return result;
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Unknown error occurred";
        setError(errorMessage);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  return {
    callWebhook,
    loading,
    error,
    response,
  };
}
