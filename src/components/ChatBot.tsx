import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageCircle, Send, Zap, RefreshCw } from "lucide-react";
import { useWebhook } from "@/hooks/useWebhook";
import { useToast } from "@/hooks/use-toast";

// 🔹 Webhook payload types
export interface WebhookData {
  id: string;
  event: string;
  payload: unknown;
  timestamp: string;
}

export interface WebhookResponse {
  data?: WebhookData;
}

interface Message {
  id: string;
  text: string;
  sender: "user" | "bot";
  timestamp: Date;
  webhookData?: WebhookData;
}

interface ChatbotProps {
  onWebhookUpdate?: (data: WebhookData) => void;
}

export function Chatbot({ onWebhookUpdate }: ChatbotProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      text: "Hello! I can help you update your dashboard data from the webhook. Just ask me to refresh the data!",
      sender: "bot",
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // ✅ Now strongly typed with generic
  const { callWebhook, loading } = useWebhook<WebhookResponse>();
  const { toast } = useToast();

  const WEBHOOK_URL =
    "https://unique-gnu-adequately.ngrok-free.app/webhook-test/googlesheetaccessdashboarddata";

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleWebhookCall = async () => {
    try {
      const response = await callWebhook(WEBHOOK_URL);

      const botMessage: Message = {
        id: Date.now().toString(),
        text: `✅ Successfully fetched data from webhook! Updated dashboard with fresh data.`,
        sender: "bot",
        timestamp: new Date(),
        webhookData: response?.data,
      };

      setMessages((prev) => [...prev, botMessage]);

      if (onWebhookUpdate && response?.data) {
        onWebhookUpdate(response.data);
      }

      toast({
        title: "Webhook Success",
        description: "Dashboard data updated from webhook",
      });
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to fetch webhook data";

      const botMessage: Message = {
        id: Date.now().toString(),
        text: `❌ Failed to fetch data from webhook: ${errorMessage}`,
        sender: "bot",
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, botMessage]);

      toast({
        title: "Webhook Error",
        description: errorMessage,
        variant: "error",
      });
    }
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputValue,
      sender: "user",
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");

    const lowerInput = inputValue.toLowerCase();

    if (
      lowerInput.includes("refresh") ||
      lowerInput.includes("update") ||
      lowerInput.includes("webhook") ||
      lowerInput.includes("data")
    ) {
      await handleWebhookCall();
    } else if (lowerInput.includes("hello") || lowerInput.includes("hi")) {
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: "Hello! I can help you refresh your dashboard data. Just ask me to update or refresh the data!",
        sender: "bot",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botMessage]);
    } else {
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: 'I can help you refresh dashboard data from the webhook. Try saying "refresh data" or "update dashboard"!',
        sender: "bot",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botMessage]);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <>
      {/* Chat Toggle Button */}
      <div className="fixed bottom-6 right-6 z-50">
        <Button
          onClick={() => setIsOpen(!isOpen)}
          className="glass glass-hover w-14 h-14 rounded-full border-primary/30 hover:glow-primary"
          variant="outline"
        >
          <MessageCircle className="w-6 h-6 text-primary" />
        </Button>
      </div>

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 w-96 h-96 glass rounded-lg border border-primary/20 shadow-2xl z-40 overflow-hidden">
          <ScrollArea className="flex-1 h-64 p-4">
            <div className="space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex gap-2 ${
                    message.sender === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div className="glass border border-primary/20 p-3 rounded-lg max-w-[75%]">
                    <p className="text-sm">{message.text}</p>
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex gap-2 justify-start">
                  <div className="w-6 h-6 rounded-full bg-gradient-to-r from-primary to-secondary flex items-center justify-center">
                    <RefreshCw className="w-3 h-3 text-white animate-spin" />
                  </div>
                  <div className="glass border border-primary/20 p-3 rounded-lg">
                    <p className="text-sm">Fetching webhook data...</p>
                  </div>
                </div>
              )}
            </div>
            <div ref={messagesEndRef} />
          </ScrollArea>

          {/* Input Area */}
          <div className="p-4 border-t border-primary/20 bg-primary/5">
            <div className="flex gap-2">
              <Input
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask me to refresh data..."
                className="glass border-primary/20 focus:border-primary/40"
                disabled={loading}
              />
              <Button
                onClick={handleSendMessage}
                disabled={!inputValue.trim() || loading}
                className="bg-primary hover:bg-primary/80"
                size="sm"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
            <div className="flex gap-2 mt-2">
              <Button
                onClick={handleWebhookCall}
                disabled={loading}
                variant="outline"
                size="sm"
                className="glass glass-hover border-primary/20 hover:glow-primary text-xs"
              >
                <Zap className="w-3 h-3 mr-1" />
                Refresh Data
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
