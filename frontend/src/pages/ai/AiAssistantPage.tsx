import { useEffect, useRef, useState, type FormEvent } from "react";
import { Sparkles, Send, Bot, User as UserIcon } from "lucide-react";
import Card from "../../components/ui/Card";
import { aiService } from "../../services/aiService";
import { useAuth } from "../../context/AuthContext";
import type { ChatMessage } from "../../types";

const suggestedQuestions = [
  "Which products are low in stock?",
  "Do we have onions?",
  "What's the price of bluetooth earbuds?",
  "What should I restock this week?",
  "Which category has the most products?",
  "What's my total inventory value?",
];

const welcomeMessage: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "Hi! I'm your inventory assistant. Ask me anything about your stock — quantities, prices, suppliers, categories, restocking, best sellers, expiry dates, revenue, and more.",
  timestamp: new Date().toISOString(),
};

export default function AiAssistantPage() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([welcomeMessage]);
  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, isThinking]);

  const send = async (question: string) => {
    if (!question.trim() || isThinking) return;
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: question,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsThinking(true);
    try {
      const answer = await aiService.ask(question);
      setMessages((prev) => [
        ...prev,
        { id: Date.now().toString() + "-a", role: "assistant", content: answer, timestamp: new Date().toISOString() },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString() + "-e",
          role: "assistant",
          content: "Sorry, I ran into an issue answering that. Please try again.",
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setIsThinking(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    send(input);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8.5rem)] max-w-3xl mx-auto">
      <div className="flex items-center gap-3 mb-4">
        <span className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-control)] bg-[var(--color-brand-50)] text-[var(--color-brand-600)]">
          <Sparkles size={20} />
        </span>
        <div>
          <h2 className="font-display text-xl font-semibold text-[var(--color-text-primary)]">AI Assistant</h2>
          <p className="text-sm text-[var(--color-text-secondary)]">Ask anything about {user?.shop_name ?? "your shop"}'s inventory</p>
        </div>
      </div>

      <Card className="flex-1 flex flex-col overflow-hidden" noPadding>
        <div ref={scrollRef} className="flex-1 overflow-y-auto px-5 py-5 space-y-4">
          {messages.map((m) => (
            <div key={m.id} className={`flex gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                  m.role === "user" ? "bg-[var(--color-surface-dark)] text-white" : "bg-[var(--color-brand-50)] text-[var(--color-brand-600)]"
                }`}
              >
                {m.role === "user" ? <UserIcon size={15} /> : <Bot size={15} />}
              </span>
              <div
                className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm whitespace-pre-line leading-relaxed ${
                  m.role === "user"
                    ? "bg-[var(--color-surface-dark)] text-white rounded-tr-sm"
                    : "bg-[var(--color-canvas)] text-[var(--color-text-primary)] rounded-tl-sm"
                }`}
              >
                {m.content}
              </div>
            </div>
          ))}
          {isThinking && (
            <div className="flex gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--color-brand-50)] text-[var(--color-brand-600)]">
                <Bot size={15} />
              </span>
              <div className="bg-[var(--color-canvas)] rounded-2xl rounded-tl-sm px-4 py-3 flex gap-1 items-center">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="h-1.5 w-1.5 rounded-full bg-[var(--color-text-muted)] animate-bounce"
                    style={{ animationDelay: `${i * 0.15}s` }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {messages.length <= 1 && (
          <div className="px-5 pb-3 flex flex-wrap gap-2">
            {suggestedQuestions.map((q) => (
              <button
                key={q}
                onClick={() => send(q)}
                className="text-xs font-medium rounded-full border border-[var(--color-border)] px-3 py-1.5 text-[var(--color-text-secondary)] hover:bg-[var(--color-canvas)] hover:text-[var(--color-text-primary)] transition-colors"
              >
                {q}
              </button>
            ))}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex items-center gap-2 border-t border-[var(--color-border-soft)] px-4 py-3">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about stock, restocking, sales trends…"
            className="flex-1 rounded-full border border-[var(--color-border)] bg-[var(--color-canvas)] px-4 py-2.5 text-sm placeholder:text-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-brand-500)]/30 focus:border-[var(--color-brand-500)] focus:bg-[var(--color-card)]"
          />
          <button
            type="submit"
            disabled={!input.trim() || isThinking}
            aria-label="Send message"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-brand-500)] text-white hover:bg-[var(--color-brand-600)] disabled:opacity-40 transition-colors"
          >
            <Send size={16} />
          </button>
        </form>
      </Card>
    </div>
  );
}
