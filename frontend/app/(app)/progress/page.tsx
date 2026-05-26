"use client";

import { useEffect, useState } from "react";
import { Flame, BookOpen, CreditCard, Star, TrendingUp } from "lucide-react";
import { api } from "@/lib/api";
import type { Lesson, LessonProgress } from "@/lib/types";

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

const UNIT_THEMES = [
  "Greetings & Introductions",
  "Numbers, Time & Dates",
  "Family & People",
  "Food & Drink",
  "Daily Routines & Verbs",
  "Travel & Directions",
  "Shopping & Money",
  "Work & Hobbies",
  "Health & Emotions",
  "Current Events & Opinion",
];

export default function ProgressPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [progress, setProgress] = useState<Map<string, LessonProgress>>(new Map());

  useEffect(() => {
    Promise.all([
      api.get<Stats>("/api/progress/stats"),
      api.get<Lesson[]>("/api/lessons"),
      api.get<LessonProgress[]>("/api/lessons/progress"),
    ]).then(([s, ls, prog]) => {
      setStats(s);
      setLessons(ls);
      setProgress(new Map(prog.map((p) => [p.lesson_id, p])));
    }).catch(console.error);
  }, []);

  if (!stats) {
    return (
      <div className="flex items-center justify-center h-full">
        <p style={{ color: "var(--text-muted)" }}>Loading…</p>
      </div>
    );
  }

  // Group lessons by unit
  const byUnit = new Map<number, Lesson[]>();
  for (const l of lessons) {
    if (!byUnit.has(l.unit_number)) byUnit.set(l.unit_number, []);
    byUnit.get(l.unit_number)!.push(l);
  }

  const totalLessons = lessons.length;
  const completedLessons = progress.size;
  const overallPct = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  // Rough level based on completed lessons
  const level = completedLessons < 5 ? "A1" : completedLessons < 15 ? "A1+" : completedLessons < 30 ? "A2" : completedLessons < 50 ? "B1" : "B2";

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-white mb-1">Your Progress</h1>
      <p className="text-sm mb-8" style={{ color: "var(--text-muted)" }}>
        Keep showing up every day — fluency is built one session at a time.
      </p>

      {/* Top stats */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="rounded-2xl p-5 flex items-center gap-4"
          style={{ background: "var(--card)", border: "1px solid var(--border)" }}>
          <div className="flex items-center justify-center rounded-xl shrink-0"
            style={{ width: 44, height: 44, background: "rgba(245,158,11,0.15)", border: "1px solid rgba(245,158,11,0.3)" }}>
            <Flame size={22} style={{ color: "var(--warning)" }} />
          </div>
          <div>
            <p className="text-2xl font-bold text-white">{stats.streak}</p>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>day streak</p>
          </div>
        </div>

        <div className="rounded-2xl p-5 flex items-center gap-4"
          style={{ background: "var(--card)", border: "1px solid var(--border)" }}>
          <div className="flex items-center justify-center rounded-xl shrink-0"
            style={{ width: 44, height: 44, background: "var(--primary-dim)", border: "1px solid var(--primary-border)" }}>
            <Star size={22} style={{ color: "var(--primary)" }} />
          </div>
          <div>
            <p className="text-2xl font-bold text-white">{stats.xp.toLocaleString()}</p>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>total XP</p>
          </div>
        </div>

        <div className="rounded-2xl p-5 flex items-center gap-4"
          style={{ background: "var(--card)", border: "1px solid var(--border)" }}>
          <div className="flex items-center justify-center rounded-xl shrink-0"
            style={{ width: 44, height: 44, background: "rgba(34,197,94,0.15)", border: "1px solid rgba(34,197,94,0.3)" }}>
            <CreditCard size={22} style={{ color: "var(--success)" }} />
          </div>
          <div>
            <p className="text-2xl font-bold text-white">{stats.words_learned}</p>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>words learned</p>
          </div>
        </div>

        <div className="rounded-2xl p-5 flex items-center gap-4"
          style={{ background: "var(--card)", border: "1px solid var(--border)" }}>
          <div className="flex items-center justify-center rounded-xl shrink-0"
            style={{ width: 44, height: 44, background: "rgba(34,197,94,0.15)", border: "1px solid rgba(34,197,94,0.3)" }}>
            <BookOpen size={22} style={{ color: "var(--success)" }} />
          </div>
          <div>
            <p className="text-2xl font-bold text-white">{stats.lessons_completed}</p>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>lessons done</p>
          </div>
        </div>
      </div>

      {/* Overall progress bar */}
      <div className="rounded-2xl p-5 mb-6"
        style={{ background: "var(--card)", border: "1px solid var(--border)" }}>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <TrendingUp size={16} style={{ color: "var(--primary)" }} />
            <span className="text-sm font-semibold text-white">Curriculum Progress</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs px-2 py-0.5 rounded-full font-semibold"
              style={{ background: "var(--primary-dim)", border: "1px solid var(--primary-border)", color: "var(--primary)" }}>
              {level}
            </span>
            <span className="text-sm font-bold text-white">{overallPct}%</span>
          </div>
        </div>
        <div className="w-full rounded-full h-2" style={{ background: "var(--border)" }}>
          <div className="h-2 rounded-full transition-all"
            style={{ background: "var(--primary)", width: `${overallPct}%` }} />
        </div>
        <p className="text-xs mt-2" style={{ color: "var(--text-dim)" }}>
          {completedLessons} / {totalLessons} lessons · A1 → B2
        </p>
      </div>

      {/* Unit breakdown */}
      <h2 className="text-sm font-semibold uppercase tracking-widest mb-3" style={{ color: "var(--text-muted)" }}>
        Units
      </h2>
      <div className="flex flex-col gap-2">
        {Array.from(byUnit.entries()).map(([unitNum, unitLessons]) => {
          const done = unitLessons.filter((l) => progress.has(l.id)).length;
          const pct = Math.round((done / unitLessons.length) * 100);
          return (
            <div key={unitNum} className="rounded-xl px-4 py-3"
              style={{ background: "var(--card)", border: "1px solid var(--border)" }}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold" style={{ color: "var(--primary)" }}>Unit {unitNum}</span>
                  <span className="text-sm text-white">{UNIT_THEMES[unitNum - 1]}</span>
                </div>
                <span className="text-xs" style={{ color: "var(--text-muted)" }}>{done}/{unitLessons.length}</span>
              </div>
              <div className="w-full rounded-full h-1" style={{ background: "var(--border)" }}>
                <div className="h-1 rounded-full transition-all"
                  style={{ background: pct === 100 ? "var(--success)" : "var(--primary)", width: `${pct}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
