export interface VocabItem {
  spanish: string;
  english: string;
  phonetic: string;
  formality?: string;
}

export interface LessonStep {
  type: "intro" | "vocab" | "cultural_note" | "exercise" | "exercise_type" | "exercise_listen";
  // intro / cultural_note
  text?: string;
  // vocab
  items?: VocabItem[];
  // exercise / exercise_listen (multiple choice)
  question?: string;
  options?: string[];
  correct?: number;
  explanation?: string;
  // exercise_listen
  audio_text?: string;
  // exercise_type
  prompt?: string;
  prompt_lang?: "en" | "es";
  answer?: string;
  accepted_answers?: string[];
}

export interface LessonContent {
  steps: LessonStep[];
}

export interface Lesson {
  id: string;
  unit_number: number;
  order_in_unit: number;
  title: string;
  type: "vocabulary" | "grammar" | "exercise";
  content: LessonContent;
  estimated_minutes: number;
}

export interface VocabularyItem {
  id: string;
  spanish: string;
  english: string;
  phonetic: string;
  part_of_speech: string;
  example_sentence_es: string;
  example_sentence_en: string;
}

export interface LessonDetail extends Lesson {
  vocabulary: VocabularyItem[];
}

export interface LessonProgress {
  lesson_id: string;
  score: number;
  correct_count: number;
  total_exercises: number;
  completed_at: string;
}
