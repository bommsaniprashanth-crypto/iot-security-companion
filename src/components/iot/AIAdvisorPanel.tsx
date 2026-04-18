import { useState, useRef, useEffect } from "react";
import { Device } from "@/hooks/useSupabaseDevices";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Bot, Send, Loader2, X } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import ReactMarkdown from "react-markdown";
import { motion, AnimatePresence } from "framer-motion";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface AIAdvisorPanelProps {
  device: Device | null;
  open: boolean;
  onClose: () => void;
}

/**
 * AI Security Advisor panel — streams AI analysis for a selected device.
 */
export function AIAdvisorPanel({ device, open, onClose }: AIAdvisorPanelProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-analyze when device changes
  useEffect(() => {
    if (device && open && messages.length === 0) {
      analyzeDevice();
    }
  }, [device?.id, open]);

  const analyzeDevice = async (question?: string) => {
    if (!device) return;
    setIsLoading(true);

    const userMsg: Message = {
      role: "user",
      content: question || `PLEASE ANALYZE: ${device.name}. 
      
Provide a response in exactly three short, user-friendly sections:
1. 👉 WHAT IS HAPPENING: (Explain the technical situation in 1 sentence)
2. ⚠️ WHY IT IS RISKY: (Explain the security threat in 1 sentence)
3. ✅ SUGGESTED FIX: (Provide one clear, actionable step to fix it)

Device Details: ${device.type}, IP: ${device.ip_address}, Score: ${device.security_score}/100, Status: ${device.status}`,
    };
    setMessages((prev) => [...prev, userMsg]);

    let assistantContent = "";
    const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-advisor`;

    try {
      const resp = await fetch(CHAT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({
          deviceInfo: device,
          question,
        }),
      });

      if (!resp.ok || !resp.body) throw new Error("Failed to start stream");

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        let newlineIndex: number;
        while ((newlineIndex = buffer.indexOf("\n")) !== -1) {
          let line = buffer.slice(0, newlineIndex);
          buffer = buffer.slice(newlineIndex + 1);
          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (!line.startsWith("data: ")) continue;
          const jsonStr = line.slice(6).trim();
          if (jsonStr === "[DONE]") break;
          try {
            const parsed = JSON.parse(jsonStr);
            const content = parsed.choices?.[0]?.delta?.content;
            if (content) {
              assistantContent += content;
              setMessages((prev) => {
                const last = prev[prev.length - 1];
                if (last?.role === "assistant") {
                  return prev.map((m, i) => (i === prev.length - 1 ? { ...m, content: assistantContent } : m));
                }
                return [...prev, { role: "assistant", content: assistantContent }];
              });
            }
          } catch {}
        }
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "⚠️ Failed to get AI analysis. Please try again." },
      ]);
    }

    setIsLoading(false);
  };

  const handleSend = () => {
    if (!input.trim() || isLoading) return;
    const q = input.trim();
    setInput("");
    analyzeDevice(q);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, x: 300 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 300 }}
          className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col border-l border-border bg-card shadow-xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <div className="flex items-center gap-2">
              <div className="rounded-lg bg-primary/15 p-1.5">
                <Bot className="h-4 w-4 text-primary" />
              </div>
              <div>
                <h3 className="font-display text-sm font-semibold text-foreground">AI Security Advisor</h3>
                <p className="text-[10px] text-muted-foreground">
                  {device ? device.name : "Select a device"}
                </p>
              </div>
            </div>
            <Button size="icon" variant="ghost" onClick={onClose} className="text-muted-foreground">
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Messages */}
          <ScrollArea className="flex-1 p-4">
            <div ref={scrollRef} className="space-y-4">
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`rounded-lg p-3 text-sm ${
                    msg.role === "user"
                      ? "ml-8 bg-primary/10 text-foreground"
                      : "mr-4 bg-accent text-foreground"
                  }`}
                >
                  {msg.role === "assistant" ? (
                    <div className="prose prose-sm prose-invert max-w-none">
                      <ReactMarkdown>{msg.content}</ReactMarkdown>
                    </div>
                  ) : (
                    msg.content
                  )}
                </div>
              ))}
              {isLoading && messages[messages.length - 1]?.role !== "assistant" && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Analyzing...
                </div>
              )}
            </div>
          </ScrollArea>

          {/* Input */}
          <div className="border-t border-border p-3">
            <div className="flex gap-2">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                placeholder="Ask about this device..."
                className="border-border bg-secondary text-foreground placeholder:text-muted-foreground"
              />
              <Button size="icon" onClick={handleSend} disabled={isLoading} className="bg-primary text-primary-foreground">
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
