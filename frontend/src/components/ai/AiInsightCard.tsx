import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Sparkles, Send, ArrowUpRight } from "lucide-react";
import Card from "../ui/Card";
import { aiService } from "../../services/aiService";

const quickPrompts = ["Low stock items?", "What should I restock?", "Best sellers?"];

interface AiInsightCardProps {
  className?: string;
}

export default function AiInsightCard({ className = "" }: AiInsightCardProps) {
  const [input, setInput] = useState("");
  const [answer, setAnswer] = useState<string | null>(null);
  const [isThinking, setIsThinking] = useState(false);

  const ask = async (question: string) => {
    if (!question.trim() || isThinking) return;
    setIsThinking(true);
    setInput("");
    try {
      const reply = await aiService.ask(question);
      setAnswer(reply);
    } catch {
      setAnswer("Sorry, I ran into an issue answering that. Please try again.");
    } finally {
      setIsThinking(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    ask(input);
  };

  return (
    <Card className={`flex flex-col ${className}`} noPadding>
      <div className="flex items-center justify-between px-5 pt-5 pb-1">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-control)] bg-[var(--color-brand-50)] text-[var(--color-brand-600)]">
            <Sparkles size={17} />
          </span>
          <div>
            <h3 className="font-display font-semibold text-[var(--color-text-primary)] text-sm leading-tight">AI Assistant</h3>
            <p className="text-xs text-[var(--color-text-muted)]">Ask about your stock</p>
          </div>
        </div>
        <Link
          to="/ai-assistant"
          className="text-xs text-[var(--color-brand-600)] font-medium flex items-center gap-0.5 hover:underline shrink-0"
        >
          Full chat <ArrowUpRight size={12} />
        </Link>
      </div>

      <div className="px-5 pt-3 flex-1 min-h-[92px]">
        {isThinking ? (
          <div className="flex gap-1 items-center h-full pb-3">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="h-1.5 w-1.5 rounded-full bg-[var(--color-text-muted)] animate-bounce"
                style={{ animationDelay: `${i * 0.15}s` }}
              />
            ))}
          </div>
        ) : answer ? (
          <p className="text-sm text-[var(--color-text-primary)] whitespace-pre-line leading-relaxed pb-3">{answer}</p>
        ) : (
          <div className="flex flex-wrap gap-2 pb-3">
            {quickPrompts.map((p) => (
              <button
                key={p}
                onClick={() => ask(p)}
                className="text-xs font-medium rounded-full border border-[var(--color-border)] px-3 py-1.5 text-[var(--color-text-secondary)] hover:bg-[var(--color-canvas)] hover:text-[var(--color-text-primary)] transition-colors"
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="flex items-center gap-2 border-t border-[var(--color-border-soft)] px-4 py-3">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="e.g. how much rice do we have?"
          className="flex-1 rounded-full border border-[var(--color-border)] bg-[var(--color-canvas)] px-3.5 py-2 text-xs placeholder:text-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-brand-500)]/30 focus:border-[var(--color-brand-500)] focus:bg-[var(--color-card)] transition-colors"
        />
        <button
          type="submit"
          disabled={!input.trim() || isThinking}
          aria-label="Send message"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--color-brand-500)] text-white hover:bg-[var(--color-brand-600)] disabled:opacity-40 transition-colors"
        >
          <Send size={14} />
        </button>
      </form>
    </Card>
  );
}
