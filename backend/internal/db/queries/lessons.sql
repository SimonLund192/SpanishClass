-- name: ListLessons :many
SELECT * FROM lessons ORDER BY unit_number, order_in_unit;

-- name: GetLesson :one
SELECT * FROM lessons WHERE id = $1 LIMIT 1;

-- name: ListVocabularyByLesson :many
SELECT * FROM vocabulary WHERE lesson_id = $1 ORDER BY created_at;

-- name: GetVocabularyByID :one
SELECT * FROM vocabulary WHERE id = $1 LIMIT 1;

-- name: UpdateVocabularyAudioCache :exec
UPDATE vocabulary SET audio_cache = $2 WHERE id = $1;

-- name: GetLessonProgress :many
SELECT * FROM user_lesson_progress WHERE user_id = $1;

-- name: UpsertLessonProgress :one
INSERT INTO user_lesson_progress (user_id, lesson_id, score, correct_count, total_exercises)
VALUES ($1, $2, $3, $4, $5)
ON CONFLICT (user_id, lesson_id) DO UPDATE
  SET score           = GREATEST(user_lesson_progress.score, EXCLUDED.score),
      correct_count   = EXCLUDED.correct_count,
      total_exercises = EXCLUDED.total_exercises,
      completed_at    = NOW()
RETURNING *;
