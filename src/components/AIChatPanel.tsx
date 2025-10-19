import React, { useState } from "react";
import { useChat } from "ai/react";

interface AIChatPanelProps {
  spreadsheetId?: string;
  range?: string;
}

export const AIChatPanel: React.FC<AIChatPanelProps> = ({
  spreadsheetId,
  range = "A:Z",
}) => {
  const { messages, input, handleInputChange, handleSubmit, isLoading } =
    useChat({
      api: "/api/ai/chat",
      body: {
        spreadsheetId,
        range,
      },
    });

  return (
    <div className="space-y-4 p-4 bg-gray-50 rounded-lg h-96 flex flex-col">
      <h3 className="text-lg font-semibold">AI Assistant</h3>

      <div className="flex-1 overflow-y-auto space-y-3">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`p-3 rounded-lg ${
              message.role === "user" ? "bg-blue-100 ml-4" : "bg-white mr-4"
            }`}
          >
            <div className="text-sm text-gray-600 mb-1">
              {message.role === "user" ? "You" : "AI Assistant"}
            </div>
            <div className="whitespace-pre-wrap">{message.content}</div>
          </div>
        ))}

        {isLoading && (
          <div className="bg-white mr-4 p-3 rounded-lg">
            <div className="text-sm text-gray-600 mb-1">AI Assistant</div>
            <div className="animate-pulse">Thinking...</div>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          value={input}
          onChange={handleInputChange}
          placeholder="Ask about your sheet data..."
          className="flex-1 p-3 border rounded-lg focus:outline-none focus:border-blue-500"
          disabled={isLoading}
        />
        <button
          type="submit"
          disabled={isLoading}
          className="px-4 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50"
        >
          Send
        </button>
      </form>
    </div>
  );
};
