"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Flame, CreditCard, MessageCircle, BookOpen, Star } from "lucide-react";
import { api } from "@/lib/api";

interface Stats {
  name: string;
  xp: number;
  streak: number;
  due_cards: number;
  words_learned: number;
  lessons_completed: number;
  next_lesson_id: string;
  next_lesson_title: string;
  next_lesson_unit: number;
}

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const XP_GOAL = 200;

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    api.get<Stats>("/api/progress/stats").then(setStats).catch(console.error);
  }, []);

  const today = new Date();
  const dayName = DAYS[today.getDay()];
  const dateStr = today.toLocaleDateString("en-US", { month: "long", day: "numeric" });

  if (!stats) {
    return (
      <div className="flex items-center justify-center h-full">
        <p style={{ color: "var(--text-muted)" }}>Loading…</p>
      </div>
    );
  }

  const xpProgress = Math.min(stats.xp % XP_GOAL, XP_GOAL);
  const xpPct = (xpProgress / XP_GOAL) * 100;

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <p className="text-sm mb-0.5" style={{ color: "var(--text-muted)" }}>
            {dayName}, {dateStr}
          </p>
          <h1 className="text-2xl font-bold text-white">
            Buenos días, {stats.name.split(" ")[0]} 👋
          </h1>
        </div>
        {stats.streak > 0 && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full"
            style={{ background: "var(--card)", border: "1px solid var(--border)" }}>
            <Flame size={15} style={{ color: "var(--warning)" }} />
            <span className="text-sm font-bold" style={{ color: "var(--warning)" }}>
              {stats.streak} day streak
            </span>
          </div>
        )}
      </div>

      {/* Today's Mission */}
      {stats.next_lesson_id ? (
        <div className="rounded-2xl p-5 mb-5"
          style={{ background: "linear-gradient(135deg, #1a1333, #1e1540)", border: "1px solid var(--primary-border)" }}>
          <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: "#9c88ff" }}>
            Today&apos;s Mission
          </p>
          <p className="text-base font-semibold text-white mb-1">
            Unit {stats.next_lesson_unit} · {stats.next_lesson_title}
          </p>
          <p className="text-sm mb-4" style={{ color: "var(--text-muted)" }}>
            Continue your Spanish journey
          </p>
          <Link
            href={`/lessons/${stats.next_lesson_id}`}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white"
            style={{ background: "var(--primary)" }}
          >
            <BookOpen size={14} /> Start Lesson
          </Link>
        </div>
      ) : (
        <div className="rounded-2xl p-5 mb-5 text-center"
          style={{ background: "var(--card)", border: "1px solid var(--border)" }}>
          <p className="text-2xl mb-2">🎉</p>
          <p className="font-semibold text-white">All lessons complete!</p>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>Keep practicing with flashcards and conversation.</p>
        </div>
      )}

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        <StatCard
          label="XP Today"
          value={String(xpProgress)}
          sub={`/ ${XP_GOAL} goal`}
          color="var(--success)"
          progress={xpPct}
        />
        <StatCard
          label="Words Known"
          value={String(stats.words_learned)}
          sub={`${stats.lessons_completed} lessons done`}
          color="var(--warning)"
        />
        <StatCard
          label="Cards Due"
          value={String(stats.due_cards)}
          sub="for review"
          color="var(--primary)"
        />
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-2 gap-3">
        <QuickAction
          href="/flashcards"
          icon={<CreditCard size={20} style={{ color: "var(--primary)" }} />}
          title="Review Flashcards"
          sub={stats.due_cards > 0 ? `${stats.due_cards} cards due` : "All caught up!"}
          cta="Start Review"
        />
        <QuickAction
          href="/conversation"
          icon={<MessageCircle size={20} style={{ color: "#22c55e" }} />}
          title="Practice Speaking"
          sub="Chat with Sofía in Spanish"
          cta="Start Chat"
        />
      </div>
    </div>
  );
}

function StatCard({ label, value, sub, color, progress }: {
  label: string; value: string; sub: string; color: string; progress?: number;
}) {
  return (
    <div className="rounded-xl p-4" style={{ background: "var(--card)", border: "1px solid var(--border)" }}>
      <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color }}>{label}</p>
      <p className="text-2xl font-bold text-white">{value}</p>
      <p className="text-xs mt-0.5" style={{ color: "var(--text-dim)" }}>{sub}</p>
      {progress !== undefined && (
        <div className="mt-2 rounded-full h-1" style={{ background: "var(--border)" }}>
          <div className="h-1 rounded-full" style={{ background: color, width: `${progress}%` }} />
        </div>
      )}
    </div>
  );
}

function QuickAction({ href, icon, title, sub, cta }: {
  href: string; icon: React.ReactNode; title: string; sub: string; cta: string;
}) {
  return (
    <Link href={href} className="block rounded-xl p-4 group"
      style={{ background: "var(--card)", border: "1px solid var(--border)" }}>
      <div className="mb-2">{icon}</div>
      <p className="text-sm font-semibold text-white mb-1">{title}</p>
      <p className="text-xs mb-3" style={{ color: "var(--text-muted)" }}>{sub}</p>
      <p className="text-xs font-semibold" style={{ color: "var(--primary)" }}>{cta} →</p>
    </Link>
  );
}
