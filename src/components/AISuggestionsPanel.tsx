import React, { useState } from 'react';

interface Suggestion {
  type: 'update' | 'add' | 'delete';
  description: string;
  range: string;
  newValues: string[][];
}

interface SuggestionsResponse {
  suggestions: Suggestion[];
  analysis: string;
}

interface AISuggestionsPanelProps {
  spreadsheetId?: string;
  range?: string;
  onApplySuggestion?: (suggestion: Suggestion) => void;
}

export const AISuggestionsPanel: React.FC<AISuggestionsPanelProps> = ({
  spreadsheetId,
  range = 'A1:Z100',
  onApplySuggestion,
}) => {
  const [context, setContext] = useState('');
  const [suggestions, setSuggestions] = useState<SuggestionsResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const generateSuggestions = async () => {
    if (!spreadsheetId) return;

    setLoading(true);
    try {
      const response = await fetch('/api/ai/suggest-updates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ spreadsheetId, range, context }),
      });

      const result = await response.json();
      if (result.success) {
        setSuggestions(result.suggestions);
      }
    } catch (error) {
      console.error('Error generating suggestions:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
      <h3 className="text-lg font-semibold">AI Suggestions</h3>
      
      <div>
        <label className="block text-sm font-medium mb-2">
          Context (Optional)
        </label>
        <input
          type="text"
          value={context}
          onChange={(e) => setContext(e.target.value)}
          placeholder="What kind of improvements do you want?"
          className="w-full p-3 border rounded-lg focus:outline-none focus:border-blue-500"
        />
        <button
          onClick={generateSuggestions}
          disabled={loading || !spreadsheetId}
          className="mt-2 px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50"
        >
          {loading ? 'Generating...' : 'Get AI Suggestions'}
        </button>
      </div>

      {suggestions && (
        <div className="space-y-4">
          {suggestions.analysis && (
            <div>
              <h4 className="font-medium mb-2">Analysis:</h4>
              <div className="p-3 bg-white border rounded-lg text-sm">
                {suggestions.analysis}
              </div>
            </div>
          )}

          {suggestions.suggestions && suggestions.suggestions.length > 0 && (
            <div>
              <h4 className="font-medium mb-2">Suggestions:</h4>
              <div className="space-y-2">
                {suggestions.suggestions.map((suggestion, index) => (
                  <div key={index} className="p-3 bg-white border rounded-lg">
                    <div className="flex justify-between items-start mb-2">
                      <span className={`px-2 py-1 rounded text-xs ${
                        suggestion.type === 'update' ? 'bg-blue-100 text-blue-800' :
                        suggestion.type === 'add' ? 'bg-green-100 text-green-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {suggestion.type.toUpperCase()}
                      </span>
                      {onApplySuggestion && (
                        <button
                          onClick={() => onApplySuggestion(suggestion)}
                          className="px-2 py-1 text-xs bg-gray-200 hover:bg-gray-300 rounded"
                        >
                          Apply
                        </button>
                      )}
                    </div>
                    <p className="text-sm mb-1">{suggestion.description}</p>
                    <p className="text-xs text-gray-600">Range: {suggestion.range}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
