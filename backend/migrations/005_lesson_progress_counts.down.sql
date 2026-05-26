ALTER TABLE user_lesson_progress
  DROP COLUMN IF EXISTS correct_count,
  DROP COLUMN IF EXISTS total_exercises;
