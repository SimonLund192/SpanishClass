"use client";

import { useEffect, useRef, useState } from "react";
import { Send, Volume2, Bot } from "lucide-react";
import { api } from "@/lib/api";
import { useSSE, type Correction } from "@/hooks/useSSE";
import { getStoredUser } from "@/lib/auth";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  correction?: Correction | null;
  streaming?: boolean;
}

export default function ConversationPage() {
  const [convId, setConvId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [topic, setTopic] = useState("Greetings");
  const bottomRef = useRef<HTMLDivElement>(null);
  const { send } = useSSE();
  const user = getStoredUser();

  // Create or load conversation on mount
  useEffect(() => {
    api.get<{ id: string; topic: string }[]>("/api/conversations")
      .then((convs) => {
        if (convs.length > 0) {
          const latest = convs[0];
          setConvId(latest.id);
          setTopic(latest.topic);
          return api.get<Message[]>(`/api/conversations/${latest.id}/messages`);
        }
        return api.post<{ id: string; topic: string }>("/api/conversations", { topic })
          .then((conv) => { setConvId(conv.id); return []; });
      })
      .then((msgs) => setMessages(msgs as Message[]))
      .catch(console.error);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleSend() {
    if (!convId || !input.trim() || sending) return;
    const content = input.trim();
    setInput("");
    setSending(true);

    // Append user message immediately
    const userMsg: Message = { id: crypto.randomUUID(), role: "user", content };
    setMessages((prev) => [...prev, userMsg]);

    // Append placeholder for streaming assistant message
    const assistantId = crypto.randomUUID();
    setMessages((prev) => [
      ...prev,
      { id: assistantId, role: "assistant", content: "", streaming: true },
    ]);

    let built = "";
    await send(
      `/api/conversations/${convId}/messages`,
      { content },
      {
        onToken: (token) => {
          built += token;
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId ? { ...m, content: built } : m
            )
          );
        },
        onDone: (correction) => {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId ? { ...m, streaming: false, correction } : m
            )
          );
          setSending(false);
        },
        onError: (err) => {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? { ...m, content: `[Error: ${err}]`, streaming: false }
                : m
            )
          );
          setSending(false);
        },
      }
    );
  }

  function playAudio(text: string) {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "es-ES";
    speechSynthesis.speak(u);
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-6 py-4 flex items-center gap-3" style={{ borderBottom: "1px solid var(--border)", background: "var(--card)" }}>
        <div className="flex items-center justify-center rounded-full shrink-0"
          style={{ width: 36, height: 36, background: "linear-gradient(135deg, #6c63ff, #9c88ff)" }}>
          <Bot size={18} className="text-white" />
        </div>
        <div>
          <p className="text-sm font-semibold text-white">Sofía — AI Tutor</p>
          <p className="text-xs" style={{ color: "var(--success)" }}>
            ● Responds in Spanish · English available with /help
          </p>
        </div>
        <div className="ml-auto px-3 py-1 rounded-lg text-xs" style={{ background: "var(--border)", color: "var(--text-muted)" }}>
          Topic: {topic}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-4 flex flex-col gap-4">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full gap-3 text-center">
            <div className="text-4xl">👋</div>
            <p className="font-semibold text-white">¡Hola! Soy Sofía.</p>
            <p className="text-sm max-w-xs" style={{ color: "var(--text-muted)" }}>
              Start the conversation in Spanish. Type anything — I&apos;ll respond in Spanish and gently correct mistakes.
            </p>
          </div>
        )}

        {messages.map((msg) => (
          <div key={msg.id} className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
            {/* Avatar */}
            <div className="shrink-0 flex items-start">
              {msg.role === "assistant" ? (
                <div className="flex items-center justify-center rounded-full"
                  style={{ width: 28, height: 28, background: "linear-gradient(135deg, #6c63ff, #9c88ff)" }}>
                  <Bot size={14} className="text-white" />
                </div>
              ) : (
                <div className="flex items-center justify-center rounded-full text-xs font-bold"
                  style={{ width: 28, height: 28, background: "var(--border-subtle)", color: "var(--text-muted)" }}>
                  {user?.name?.[0]?.toUpperCase() ?? "U"}
                </div>
              )}
            </div>

            {/* Bubble */}
            <div className="flex flex-col gap-2 max-w-[72%]">
              <div className="rounded-2xl px-4 py-3 text-sm leading-relaxed"
                style={{
                  background: msg.role === "user" ? "var(--primary-dim)" : "var(--card)",
                  border: `1px solid ${msg.role === "user" ? "var(--primary-border)" : "var(--border)"}`,
                  color: "var(--text)",
                  borderRadius: msg.role === "user" ? "18px 4px 18px 18px" : "4px 18px 18px 18px",
                }}
              >
                {msg.content}
                {msg.streaming && (
                  <span className="inline-block w-1.5 h-3.5 ml-0.5 rounded-sm animate-pulse" style={{ background: "var(--primary)" }} />
                )}
              </div>

              {/* Translation hint + audio for assistant */}
              {msg.role === "assistant" && !msg.streaming && msg.content && (
                <div className="flex items-center gap-2 px-1">
                  <button onClick={() => playAudio(msg.content)}
                    className="flex items-center justify-center rounded-full"
                    style={{ width: 22, height: 22, background: "var(--border)", color: "var(--text-dim)" }}>
                    <Volume2 size={11} />
                  </button>
                </div>
              )}

              {/* Correction callout */}
              {msg.correction && (
                <div className="rounded-xl px-3 py-2.5 text-xs" style={{ background: "#1a2a1a", border: "1px solid rgba(34,197,94,0.27)" }}>
                  <p className="font-semibold mb-1" style={{ color: "var(--success)" }}>💡 Small note</p>
                  <p style={{ color: "#ccc" }}>
                    You said{" "}
                    <span style={{ color: "var(--error)", textDecoration: "line-through" }}>{msg.correction.original}</span>
                    {" — "}
                    <span style={{ color: "var(--success)", fontWeight: 600 }}>{msg.correction.corrected}</span>
                    {" sounds more natural. "}
                    {msg.correction.explanation}
                  </p>
                </div>
              )}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="px-6 py-4 flex gap-3 items-end" style={{ borderTop: "1px solid var(--border)", background: "var(--card)" }}>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
          placeholder="Escribe en español… (or /help for English)"
          rows={1}
          className="flex-1 resize-none rounded-xl px-4 py-3 text-sm text-white outline-none"
          style={{ background: "var(--bg)", border: "1px solid var(--border)", maxHeight: 120 }}
        />
        <button
          onClick={handleSend}
          disabled={!input.trim() || sending}
          className="flex items-center justify-center rounded-xl shrink-0 disabled:opacity-40 transition-opacity"
          style={{ width: 42, height: 42, background: "var(--primary)", color: "white" }}
        >
          <Send size={16} />
        </button>
      </div>
    </div>
  );
}
