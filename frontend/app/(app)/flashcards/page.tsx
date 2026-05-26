"use client";

import { useEffect, useState, useCallback } from "react";
import { Volume2, CheckCircle } from "lucide-react";
import { api } from "@/lib/api";

interface DueCard {
  id: string;
  spanish: string;
  english: string;
  phonetic: string;
  part_of_speech: string;
  example_sentence_es: string;
  example_sentence_en: string;
  interval_days: number;
  ease_factor: number;
  repetitions: number;
  label_again: string;
  label_hard: string;
  label_good: string;
  label_easy: string;
}

const RATINGS = [
  { value: 0, label: "Again", emoji: "😰", color: "var(--error)",   bg: "#2a1a1a", border: "rgba(248,113,113,0.27)" },
  { value: 1, label: "Hard",  emoji: "😕", color: "var(--warning)", bg: "#2a2010", border: "rgba(245,158,11,0.27)"  },
  { value: 2, label: "Good",  emoji: "🙂", color: "var(--success)", bg: "#1a2a1a", border: "rgba(34,197,94,0.27)"  },
  { value: 3, label: "Easy",  emoji: "😄", color: "var(--primary)", bg: "#1a1a2a", border: "rgba(108,99,255,0.27)" },
] as const;

export default function FlashcardsPage() {
  const [cards, setCards] = useState<DueCard[]>([]);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [rating, setRating] = useState(false);
  const [done, setDone] = useState(0);
  const [loaded, setLoaded] = useState(false);

  const loadCards = useCallback(() => {
    setLoaded(false);
    api.get<DueCard[]>("/api/flashcards/due")
      .then((cs) => { setCards(cs); setIndex(0); setRevealed(false); setDone(0); })
      .catch(console.error)
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => { loadCards(); }, [loadCards]);

  async function handleRate(r: number) {
    if (rating) return;
    setRating(true);
    const card = cards[index];
    try {
      await api.post(`/api/flashcards/${card.id}/review`, { rating: r });
    } catch (e) {
      console.error(e);
    }
    setDone((d) => d + 1);
    if (index + 1 >= cards.length) {
      setCards([]);
    } else {
      setIndex((i) => i + 1);
      setRevealed(false);
    }
    setRating(false);
  }

  function playAudio(word: string) {
    const u = new SpeechSynthesisUtterance(word);
    u.lang = "es-ES";
    speechSynthesis.speak(u);
  }

  // Empty state
  if (loaded && cards.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4">
        <CheckCircle size={48} style={{ color: "var(--success)" }} />
        <h2 className="text-xl font-bold text-white">
          {done > 0 ? `Nice work! ${done} card${done > 1 ? "s" : ""} reviewed.` : "All caught up!"}
        </h2>
        <p style={{ color: "var(--text-muted)" }} className="text-sm">
          No cards due right now. Come back later or complete a lesson to add more.
        </p>
        {done > 0 && (
          <button
            onClick={loadCards}
            className="mt-2 px-5 py-2 rounded-xl text-sm font-semibold text-white"
            style={{ background: "var(--primary)" }}
          >
            Check for more
          </button>
        )}
      </div>
    );
  }

  if (!loaded) {
    return (
      <div className="flex items-center justify-center h-full">
        <p style={{ color: "var(--text-muted)" }}>Loading cards…</p>
      </div>
    );
  }

  const card = cards[index];
  const total = cards.length + done;
  const progress = done / total;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-8 pt-6 pb-4" style={{ borderBottom: "1px solid var(--border)" }}>
        <div className="flex items-center justify-between mb-3">
          <h1 className="text-lg font-bold text-white">Flashcard Review</h1>
          <span className="text-sm" style={{ color: "var(--text-muted)" }}>
            {done} / {total} done
          </span>
        </div>
        <div className="w-full rounded-full h-1.5" style={{ background: "var(--border)" }}>
          <div
            className="h-1.5 rounded-full transition-all"
            style={{ background: "var(--primary)", width: `${progress * 100}%` }}
          />
        </div>
      </div>

      {/* Card area */}
      <div className="flex-1 flex flex-col items-center justify-center px-8 gap-6">
        {/* The flashcard */}
        <div
          className="w-full max-w-md rounded-2xl p-8 flex flex-col items-center gap-4 cursor-pointer select-none"
          style={{ background: "var(--card)", border: "1px solid var(--border)" }}
          onClick={() => !revealed && setRevealed(true)}
        >
          {/* Front: Spanish */}
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: "var(--primary)" }}>
              Spanish
            </p>
            <p className="text-4xl font-bold text-white mb-1">{card.spanish}</p>
            <p className="text-sm italic" style={{ color: "var(--text-dim)" }}>{card.phonetic}</p>
            <button
              onClick={(e) => { e.stopPropagation(); playAudio(card.spanish); }}
              className="mt-3 flex items-center justify-center rounded-full mx-auto"
              style={{ width: 36, height: 36, background: "var(--primary-dim)", border: "1px solid var(--primary-border)", color: "var(--primary)" }}
            >
              <Volume2 size={16} />
            </button>
          </div>

          {/* Divider */}
          <div className="w-3/4 h-px" style={{ background: "var(--border)" }} />

          {/* Back: revealed or tap prompt */}
          {revealed ? (
            <div className="text-center flex flex-col gap-2">
              <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: "var(--success)" }}>
                English
              </p>
              <p className="text-2xl font-semibold text-white">{card.english}</p>
              {card.part_of_speech && (
                <span className="text-xs px-2 py-0.5 rounded self-center" style={{ background: "var(--border)", color: "var(--text-muted)" }}>
                  {card.part_of_speech}
                </span>
              )}
              {card.example_sentence_es && (
                <p className="text-sm italic mt-1" style={{ color: "var(--text-muted)" }}>
                  &ldquo;{card.example_sentence_es}&rdquo;
                </p>
              )}
              {card.example_sentence_en && (
                <p className="text-xs" style={{ color: "var(--text-dim)" }}>
                  {card.example_sentence_en}
                </p>
              )}
            </div>
          ) : (
            <p className="text-sm" style={{ color: "var(--text-dim)" }}>
              Tap to reveal answer
            </p>
          )}
        </div>

        {/* Rating buttons — only show after reveal */}
        {revealed && (
          <div className="w-full max-w-md">
            <p className="text-xs text-center uppercase tracking-widest mb-3" style={{ color: "var(--text-dim)" }}>
              How well did you know it?
            </p>
            <div className="grid grid-cols-4 gap-2">
              {RATINGS.map((r) => (
                <button
                  key={r.value}
                  onClick={() => handleRate(r.value)}
                  disabled={rating}
                  className="flex flex-col items-center gap-1 py-3 rounded-xl text-xs font-semibold disabled:opacity-50 transition-opacity"
                  style={{ background: r.bg, border: `1px solid ${r.border}`, color: r.color }}
                >
                  <span className="text-lg">{r.emoji}</span>
                  <span>{r.label}</span>
                  <span className="text-xs font-normal opacity-70">
                    {r.value === 0 ? card.label_again
                      : r.value === 1 ? card.label_hard
                      : r.value === 2 ? card.label_good
                      : card.label_easy}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
