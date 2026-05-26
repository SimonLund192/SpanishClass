"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, CheckCircle, Lock, Clock } from "lucide-react";
import { api } from "@/lib/api";
import type { Lesson, LessonProgress } from "@/lib/types";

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

const UNIT_LEVELS = ["A1", "A1", "A1", "A1–A2", "A2", "A2", "A2–B1", "B1", "B1–B2", "B2"];

export default function LessonsPage() {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [progress, setProgress] = useState<Map<string, LessonProgress>>(new Map());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get<Lesson[]>("/api/lessons"),
      api.get<LessonProgress[]>("/api/lessons/progress"),
    ]).then(([ls, prog]) => {
      setLessons(ls);
      setProgress(new Map(prog.map((p) => [p.lesson_id, p])));
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  const byUnit = new Map<number, Lesson[]>();
  for (const l of lessons) {
    if (!byUnit.has(l.unit_number)) byUnit.set(l.unit_number, []);
    byUnit.get(l.unit_number)!.push(l);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <p style={{ color: "var(--text-muted)" }}>Loading…</p>
      </div>
    );
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-white mb-1">Lessons</h1>
      <p className="text-sm mb-8" style={{ color: "var(--text-muted)" }}>
        10 units · A1 → B2 · Complete each unit to unlock the next
      </p>

      <div className="flex flex-col gap-6">
        {Array.from(byUnit.entries()).map(([unitNum, unitLessons]) => {
          const completedCount = unitLessons.filter((l) => progress.has(l.id)).length;
          const allPrevComplete =
            unitNum === 1 ||
            (byUnit.get(unitNum - 1) ?? []).every((l) => progress.has(l.id));
          const locked = !allPrevComplete;

          return (
            <div
              key={unitNum}
              className="rounded-2xl overflow-hidden"
              style={{ background: "var(--card)", border: "1px solid var(--border)", opacity: locked ? 0.5 : 1 }}
            >
              <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: "1px solid var(--border)" }}>
                <div className="flex items-center gap-3">
                  {locked
                    ? <Lock size={16} style={{ color: "var(--text-dim)" }} />
                    : <BookOpen size={16} style={{ color: "var(--primary)" }} />}
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-widest mr-2" style={{ color: "var(--primary)" }}>
                      Unit {unitNum}
                    </span>
                    <span className="text-white font-semibold">{UNIT_THEMES[unitNum - 1]}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: "var(--border-subtle)", color: "var(--text-muted)" }}>
                    {UNIT_LEVELS[unitNum - 1]}
                  </span>
                  <span className="text-xs" style={{ color: "var(--text-muted)" }}>
                    {completedCount}/{unitLessons.length}
                  </span>
                </div>
              </div>

              <div className="flex flex-col">
                {unitLessons.map((lesson, i) => {
                  const done = progress.has(lesson.id);
                  const isNext = !done && unitLessons.slice(0, i).every((l) => progress.has(l.id));
                  const lessonLocked = locked || (!done && !isNext && i > 0);

                  return (
                    <div
                      key={lesson.id}
                      className="flex items-center justify-between px-5 py-3"
                      style={{ borderTop: i > 0 ? "1px solid var(--border)" : undefined, opacity: lessonLocked ? 0.4 : 1 }}
                    >
                      <div className="flex items-center gap-3">
                        {done
                          ? <CheckCircle size={16} style={{ color: "var(--success)" }} />
                          : <div className="rounded-full border flex items-center justify-center text-xs font-bold"
                              style={{ width: 20, height: 20, borderColor: isNext ? "var(--primary)" : "var(--border-subtle)", color: isNext ? "var(--primary)" : "var(--text-dim)" }}>
                              {lesson.order_in_unit}
                            </div>}
                        <span className="text-sm" style={{ color: done ? "var(--text-muted)" : "var(--text)" }}>
                          {lesson.title}
                        </span>
                        <span className="text-xs capitalize px-1.5 py-0.5 rounded" style={{ background: "var(--border)", color: "var(--text-muted)" }}>
                          {lesson.type}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        {done && progress.get(lesson.id)!.total_exercises > 0 && (
                          <span className="text-xs font-semibold px-2 py-0.5 rounded-full"
                            style={{ background: "rgba(34,197,94,0.12)", border: "1px solid rgba(34,197,94,0.25)", color: "var(--success)" }}>
                            {progress.get(lesson.id)!.correct_count}/{progress.get(lesson.id)!.total_exercises}
                          </span>
                        )}
                        <span className="text-xs flex items-center gap-1" style={{ color: "var(--text-dim)" }}>
                          <Clock size={11} /> {lesson.estimated_minutes}m
                        </span>
                        {!lessonLocked && (
                          <Link
                            href={`/lessons/${lesson.id}`}
                            className="text-xs font-semibold px-3 py-1 rounded-lg"
                            style={{
                              background: done ? "var(--border)" : isNext ? "var(--primary)" : "var(--border)",
                              color: done ? "var(--text-muted)" : "white",
                            }}
                          >
                            {done ? "Review" : "Start"}
                          </Link>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
