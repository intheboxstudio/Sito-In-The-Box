"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Send, X } from "lucide-react";
import BotMark from "./BotMark";
import { CONTACT } from "@/data/contact";

type Message = { role: "user" | "assistant"; content: string };

const WELCOME_MESSAGE =
  "Benvenuto in IN THE BOX STUDIO. Sono l'assistente virtuale che risponde alle tue domande su agenti AI, automazioni e altri servizi.";

const FALLBACK_ERROR = `Qualcosa non ha funzionato. Scrivimi tramite il modulo contatti o via email a ${CONTACT.email}.`;

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: WELCOME_MESSAGE },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const loadingRef = useRef(false);
  const messagesRef = useRef<Message[]>(messages);
  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  const ask = useCallback(async (text: string) => {
    if (!text || loadingRef.current) return;
    loadingRef.current = true;

    const userMessage: Message = { role: "user", content: text };
    // the welcome line is the widget's own, not part of the conversation
    const prev = messagesRef.current;
    const history = prev[0]?.role === "assistant" ? prev.slice(1) : prev;

    setMessages([...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: [...history, userMessage] }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: !res.ok || !data.reply ? FALLBACK_ERROR : data.reply,
        },
      ]);
    } catch {
      setMessages((prev) => [...prev, { role: "assistant", content: FALLBACK_ERROR }]);
    } finally {
      setLoading(false);
      loadingRef.current = false;
    }
  }, []);

  useEffect(() => {
    const openFromOutside = (event: Event) => {
      setOpen(true);
      const question = (event as CustomEvent<{ ask?: string }>).detail?.ask;
      if (question) void ask(question);
      else inputRef.current?.focus();
    };
    window.addEventListener("open-chat-widget", openFromOutside);
    return () => window.removeEventListener("open-chat-widget", openFromOutside);
  }, [ask]);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, loading]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void ask(input.trim());
  };

  return (
    <div className="fixed bottom-6 right-6 z-[400] flex flex-col items-end gap-3">
      {open && (
        <div
          role="dialog"
          aria-label="Assistente IN THE BOX"
          className="panel panel--lift flex h-[min(70dvh,32rem)] w-[min(90vw,22rem)] flex-col overflow-hidden"
        >
          <div className="flex items-center justify-between border-b border-rule px-md py-sm">
            <div className="flex items-center gap-xs">
              <BotMark className="h-4 w-4 text-accent" />
              <span className="text-sm font-medium text-ink">Assistente IN THE BOX</span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Chiudi la chat"
              className="rounded-full p-1.5 text-muted transition-colors duration-200 hover:bg-base-2 hover:text-ink"
            >
              <X aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>

          <div
            ref={scrollRef}
            className="flex-1 space-y-3 overflow-y-auto px-md py-md"
            aria-live="polite"
          >
            {messages.map((message, i) => (
              <div
                key={i}
                className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-[12px] px-md py-2.5 text-sm leading-relaxed ${
                    message.role === "user"
                      ? "bg-accent text-accent-ink"
                      : "bg-base-2 text-ink-2"
                  }`}
                >
                  {message.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div
                  role="status"
                  className="flex items-center gap-1 rounded-[12px] bg-base-2 px-md py-3"
                >
                  <span className="visually-hidden">Sto scrivendo</span>
                  <span aria-hidden="true" className="typing-tick" />
                  <span
                    aria-hidden="true"
                    className="typing-tick"
                    style={{ animationDelay: "160ms" }}
                  />
                  <span
                    aria-hidden="true"
                    className="typing-tick"
                    style={{ animationDelay: "320ms" }}
                  />
                </div>
              </div>
            )}
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-xs border-t border-rule p-sm"
          >
            <label htmlFor="chat-input" className="visually-hidden">
              Scrivi la tua domanda
            </label>
            <input
              id="chat-input"
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Scrivi una domanda"
              maxLength={1500}
              disabled={loading}
              autoComplete="off"
              className="min-w-0 flex-1 rounded-full border border-muted bg-base-3 px-md py-2 text-sm text-ink outline-2 -outline-offset-[3px] outline-transparent focus-visible:outline-focus disabled:opacity-55"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Invia il messaggio"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-accent-ink transition-colors duration-200 hover:bg-accent-hi disabled:cursor-not-allowed disabled:opacity-55"
            >
              <Send aria-hidden="true" className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? "Chiudi l'assistente" : "Apri l'assistente"}
        className="chat-call panel flex h-14 w-14 items-center justify-center rounded-full text-accent transition-colors duration-200 hover:text-accent-hi active:translate-y-px"
      >
        {open ? (
          <X aria-hidden="true" className="h-5 w-5" />
        ) : (
          <BotMark className="h-7 w-7" />
        )}
      </button>
    </div>
  );
}
