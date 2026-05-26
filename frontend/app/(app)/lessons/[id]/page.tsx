"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Volume2, CheckCircle } from "lucide-react";
import { api } from "@/lib/api";
import type { LessonDetail, LessonStep } from "@/lib/types";

export default function LessonDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [lesson, setLesson] = useState<LessonDetail | null>(null);
  const [stepIndex, setStepIndex] = useState(0);

  // Multiple-choice state (exercise + exercise_listen)
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);

  // Type-answer state (exercise_type)
  const [typedAnswer, setTypedAnswer] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [typeCorrect, setTypeCorrect] = useState(false);

  // Score tracking
  const [correctCount, setCorrectCount] = useState(0);
  const [totalExercises, setTotalExercises] = useState(0);

  // Results screen
  const [showResults, setShowResults] = useState(false);
  const [completing, setCompleting] = useState(false);

  useEffect(() => {
    api.get<LessonDetail>(`/api/lessons/${id}`).then(setLesson).catch(console.error);
  }, [id]);

  if (!lesson) {
    return (
      <div className="flex items-center justify-center h-full">
        <p style={{ color: "var(--text-muted)" }}>Loading…</p>
      </div>
    );
  }

  const steps = lesson.content.steps;
  const step = steps[stepIndex];
  const isLast = stepIndex === steps.length - 1;
  const isExercise = step.type === "exercise" || step.type === "exercise_type" || step.type === "exercise_listen";

  const canAdvance =
    !isExercise ||
    (step.type === "exercise_type" ? submitted : selectedAnswer !== null);

  function resetStepState() {
    setSelectedAnswer(null);
    setShowExplanation(false);
    setTypedAnswer("");
    setSubmitted(false);
    setTypeCorrect(false);
  }

  function handleSelectMC(i: number) {
    if (showExplanation) return;
    setSelectedAnswer(i);
    setShowExplanation(true);
    setTotalExercises((n) => n + 1);
    if (i === step.correct) setCorrectCount((n) => n + 1);
  }

  function handleSubmitType() {
    if (submitted || !typedAnswer.trim()) return;
    const normalize = (s: string) =>
      s.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const all = [step.answer ?? "", ...(step.accepted_answers ?? [])];
    const correct = all.some((a) => normalize(typedAnswer) === normalize(a));
    setTypeCorrect(correct);
    setSubmitted(true);
    setTotalExercises((n) => n + 1);
    if (correct) setCorrectCount((n) => n + 1);
  }

  async function handleComplete() {
    setCompleting(true);
    const score = totalExercises > 0 ? Math.round((correctCount / totalExercises) * 100) : 100;
    try {
      await api.post(`/api/lessons/${id}/complete`, {
        score,
        correct_count: correctCount,
        total_exercises: totalExercises,
      });
    } catch {
      // ignore — navigate regardless
    }
    setCompleting(false);
    setShowResults(true);
  }

  function handleNext() {
    if (isLast) {
      handleComplete();
    } else {
      resetStepState();
      setStepIndex((i) => i + 1);
    }
  }

  // Results screen
  if (showResults) {
    const pct = totalExercises > 0 ? Math.round((correctCount / totalExercises) * 100) : 100;
    const emoji = pct >= 90 ? "🎉" : pct >= 70 ? "👍" : "💪";
    return (
      <div className="flex flex-col items-center justify-center h-full gap-6 px-8 text-center">
        <div className="text-5xl">{emoji}</div>
        <div>
          <h2 className="text-2xl font-bold text-white mb-2">Lesson Complete!</h2>
          <p className="text-base" style={{ color: "var(--text-muted)" }}>
            {totalExercises > 0
              ? `You got ${correctCount} out of ${totalExercises} exercises correct (${pct}%)`
              : "Great job working through the lesson!"}
          </p>
        </div>
        <div className="flex gap-4">
          <button
            onClick={() => { resetStepState(); setStepIndex(0); setCorrectCount(0); setTotalExercises(0); setShowResults(false); }}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold"
            style={{ background: "var(--card)", border: "1px solid var(--border)", color: "var(--text-muted)" }}
          >
            Try Again
          </button>
          <button
            onClick={() => router.push("/lessons")}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white"
            style={{ background: "var(--primary)" }}
          >
            Back to Lessons
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-8 pt-6 pb-4" style={{ borderBottom: "1px solid var(--border)" }}>
        <div className="flex items-center gap-3 mb-3">
          <button onClick={() => router.push("/lessons")} style={{ color: "var(--text-dim)" }}>
            <ChevronLeft size={18} />
          </button>
          <span className="text-sm font-medium" style={{ color: "var(--text-muted)" }}>
            Unit {lesson.unit_number} · {lesson.title}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs" style={{ color: "var(--text-muted)" }}>
            {stepIndex + 1} / {steps.length}
          </span>
          <div className="flex-1 rounded-full h-1.5" style={{ background: "var(--border)" }}>
            <div
              className="h-1.5 rounded-full transition-all"
              style={{ background: "var(--primary)", width: `${((stepIndex + 1) / steps.length) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Step content */}
      <div className="flex-1 overflow-y-auto px-8 py-6">
        <StepRenderer
          step={step}
          selectedAnswer={selectedAnswer}
          showExplanation={showExplanation}
          onSelectMC={handleSelectMC}
          typedAnswer={typedAnswer}
          onTypeChange={setTypedAnswer}
          submitted={submitted}
          typeCorrect={typeCorrect}
          onSubmitType={handleSubmitType}
        />
      </div>

      {/* Footer nav */}
      <div className="px-8 py-4 flex items-center justify-between" style={{ borderTop: "1px solid var(--border)", background: "var(--card)" }}>
        <button
          onClick={() => { setStepIndex((i) => i - 1); resetStepState(); }}
          disabled={stepIndex === 0}
          className="flex items-center gap-1 text-sm disabled:opacity-30"
          style={{ color: "var(--text-muted)" }}
        >
          <ChevronLeft size={16} /> Previous
        </button>
        <button
          onClick={handleNext}
          disabled={!canAdvance || completing}
          className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold text-white disabled:opacity-40"
          style={{ background: "var(--primary)" }}
        >
          {completing ? "Saving…" : isLast ? "Finish" : "Continue"}
          {!isLast && <ChevronRight size={16} />}
          {isLast && <CheckCircle size={16} />}
        </button>
      </div>
    </div>
  );
}

function StepRenderer({
  step, selectedAnswer, showExplanation, onSelectMC,
  typedAnswer, onTypeChange, submitted, typeCorrect, onSubmitType,
}: {
  step: LessonStep;
  selectedAnswer: number | null;
  showExplanation: boolean;
  onSelectMC: (i: number) => void;
  typedAnswer: string;
  onTypeChange: (v: string) => void;
  submitted: boolean;
  typeCorrect: boolean;
  onSubmitType: () => void;
}) {
  if (step.type === "intro") {
    return (
      <div className="flex flex-col gap-4">
        <p className="text-base leading-relaxed" style={{ color: "var(--text-muted)" }}>{step.text}</p>
      </div>
    );
  }

  if (step.type === "cultural_note") {
    return (
      <div className="rounded-r-xl pl-4 py-3 pr-4" style={{ borderLeft: "3px solid var(--warning)", background: "#1a1a2e" }}>
        <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: "var(--warning)" }}>🌍 Cultural Note</p>
        <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>{step.text}</p>
      </div>
    );
  }

  if (step.type === "vocab") {
    return (
      <div className="flex flex-col gap-3">
        {step.items?.map((item, i) => (
          <VocabCard key={i} item={item} />
        ))}
      </div>
    );
  }

  if (step.type === "exercise") {
    return <MultiChoiceExercise step={step} selectedAnswer={selectedAnswer} showExplanation={showExplanation} onSelect={onSelectMC} />;
  }

  if (step.type === "exercise_listen") {
    return <ListenExercise step={step} selectedAnswer={selectedAnswer} showExplanation={showExplanation} onSelect={onSelectMC} />;
  }

  if (step.type === "exercise_type") {
    return (
      <TypeExercise
        step={step}
        typedAnswer={typedAnswer}
        onTypeChange={onTypeChange}
        submitted={submitted}
        typeCorrect={typeCorrect}
        onSubmit={onSubmitType}
      />
    );
  }

  return null;
}

function MultiChoiceExercise({ step, selectedAnswer, showExplanation, onSelect }: {
  step: LessonStep;
  selectedAnswer: number | null;
  showExplanation: boolean;
  onSelect: (i: number) => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <p className="text-base font-medium text-white">{step.question}</p>
      <div className="flex flex-col gap-2">
        {step.options?.map((opt, i) => {
          const isCorrect = i === step.correct;
          const isSelected = i === selectedAnswer;
          let bg = "var(--card)", border = "var(--border)", color = "var(--text)";
          if (showExplanation && isSelected && isCorrect) { bg = "#1a2a1a"; border = "var(--success)"; color = "var(--success)"; }
          else if (showExplanation && isSelected && !isCorrect) { bg = "#2a1a1a"; border = "var(--error)"; color = "var(--error)"; }
          else if (showExplanation && isCorrect) { bg = "#1a2a1a"; border = "var(--success)"; color = "var(--success)"; }
          return (
            <button key={i} onClick={() => onSelect(i)}
              className="text-left px-4 py-3 rounded-xl text-sm transition-colors"
              style={{ background: bg, border: `1px solid ${border}`, color }}>
              {opt}
            </button>
          );
        })}
      </div>
      {showExplanation && step.explanation && (
        <div className="rounded-xl px-4 py-3 text-sm" style={{ background: "var(--border)", color: "var(--text-muted)" }}>
          💡 {step.explanation}
        </div>
      )}
    </div>
  );
}

function ListenExercise({ step, selectedAnswer, showExplanation, onSelect }: {
  step: LessonStep;
  selectedAnswer: number | null;
  showExplanation: boolean;
  onSelect: (i: number) => void;
}) {
  const hasPlayed = useRef(false);

  useEffect(() => {
    if (!step.audio_text || hasPlayed.current) return;
    hasPlayed.current = true;
    const utterance = new SpeechSynthesisUtterance(step.audio_text);
    utterance.lang = "es-ES";
    speechSynthesis.cancel();
    speechSynthesis.speak(utterance);
  }, [step.audio_text]);

  function replay() {
    if (!step.audio_text) return;
    const utterance = new SpeechSynthesisUtterance(step.audio_text);
    utterance.lang = "es-ES";
    speechSynthesis.cancel();
    speechSynthesis.speak(utterance);
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-4 p-4 rounded-xl" style={{ background: "var(--card)", border: "1px solid var(--border)" }}>
        <button
          onClick={replay}
          className="flex items-center justify-center rounded-xl shrink-0"
          style={{ width: 52, height: 52, background: "var(--primary-dim)", border: "1px solid var(--primary-border)", color: "var(--primary)" }}
        >
          <Volume2 size={22} />
        </button>
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest mb-0.5" style={{ color: "var(--primary)" }}>Listen</p>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>Tap to replay the audio</p>
        </div>
      </div>
      <p className="text-base font-medium text-white">{step.question}</p>
      <div className="flex flex-col gap-2">
        {step.options?.map((opt, i) => {
          const isCorrect = i === step.correct;
          const isSelected = i === selectedAnswer;
          let bg = "var(--card)", border = "var(--border)", color = "var(--text)";
          if (showExplanation && isSelected && isCorrect) { bg = "#1a2a1a"; border = "var(--success)"; color = "var(--success)"; }
          else if (showExplanation && isSelected && !isCorrect) { bg = "#2a1a1a"; border = "var(--error)"; color = "var(--error)"; }
          else if (showExplanation && isCorrect) { bg = "#1a2a1a"; border = "var(--success)"; color = "var(--success)"; }
          return (
            <button key={i} onClick={() => onSelect(i)}
              className="text-left px-4 py-3 rounded-xl text-sm transition-colors"
              style={{ background: bg, border: `1px solid ${border}`, color }}>
              {opt}
            </button>
          );
        })}
      </div>
      {showExplanation && step.explanation && (
        <div className="rounded-xl px-4 py-3 text-sm" style={{ background: "var(--border)", color: "var(--text-muted)" }}>
          💡 {step.explanation}
        </div>
      )}
    </div>
  );
}

function TypeExercise({ step, typedAnswer, onTypeChange, submitted, typeCorrect, onSubmit }: {
  step: LessonStep;
  typedAnswer: string;
  onTypeChange: (v: string) => void;
  submitted: boolean;
  typeCorrect: boolean;
  onSubmit: () => void;
}) {
  const label = step.prompt_lang === "en"
    ? `Type the Spanish for: "${step.prompt}"`
    : `Translate to English: "${step.prompt}"`;

  return (
    <div className="flex flex-col gap-4">
      <p className="text-base font-medium text-white">{label}</p>
      <div className="flex gap-2">
        <input
          type="text"
          value={typedAnswer}
          onChange={(e) => !submitted && onTypeChange(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !submitted && onSubmit()}
          placeholder="Type your answer…"
          className="flex-1 px-4 py-3 rounded-xl text-sm text-white outline-none"
          style={{
            background: submitted
              ? typeCorrect ? "#1a2a1a" : "#2a1a1a"
              : "var(--card)",
            border: `1px solid ${submitted ? (typeCorrect ? "var(--success)" : "var(--error)") : "var(--border)"}`,
          }}
        />
        {!submitted && (
          <button
            onClick={onSubmit}
            disabled={!typedAnswer.trim()}
            className="px-5 py-3 rounded-xl text-sm font-semibold text-white disabled:opacity-40"
            style={{ background: "var(--primary)" }}
          >
            Check
          </button>
        )}
      </div>
      {submitted && (
        <div
          className="rounded-xl px-4 py-3 text-sm"
          style={{
            background: typeCorrect ? "#1a2a1a" : "#2a1a1a",
            border: `1px solid ${typeCorrect ? "var(--success)" : "var(--error)"}`,
            color: typeCorrect ? "var(--success)" : "var(--error)",
          }}
        >
          {typeCorrect ? (
            <span>✓ Correct!</span>
          ) : (
            <span>✗ The correct answer is: <strong>{step.answer}</strong></span>
          )}
        </div>
      )}
      {submitted && step.explanation && (
        <div className="rounded-xl px-4 py-3 text-sm" style={{ background: "var(--border)", color: "var(--text-muted)" }}>
          💡 {step.explanation}
        </div>
      )}
    </div>
  );
}

function VocabCard({ item }: { item: { spanish: string; english: string; phonetic: string; formality?: string } }) {
  function playAudio() {
    const utterance = new SpeechSynthesisUtterance(item.spanish);
    utterance.lang = "es-ES";
    speechSynthesis.speak(utterance);
  }

  return (
    <div className="flex items-center gap-4 px-4 py-3 rounded-xl" style={{ background: "var(--card)", border: "1px solid var(--border)" }}>
      <button
        onClick={playAudio}
        className="flex items-center justify-center rounded-lg shrink-0"
        style={{ width: 40, height: 40, background: "var(--primary-dim)", border: "1px solid var(--primary-border)", color: "var(--primary)" }}
      >
        <Volume2 size={16} />
      </button>
      <div className="flex-1">
        <div className="flex items-baseline gap-2">
          <span className="text-lg font-bold text-white">{item.spanish}</span>
          <span className="text-xs italic" style={{ color: "var(--text-dim)" }}>{item.phonetic}</span>
        </div>
        <div className="text-sm" style={{ color: "var(--text-muted)" }}>{item.english}</div>
      </div>
      {item.formality && (
        <span className="text-xs px-2 py-0.5 rounded shrink-0" style={{ background: "var(--border)", color: "var(--text-dim)" }}>
          {item.formality}
        </span>
      )}
    </div>
  );
}
