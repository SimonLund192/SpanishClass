-- name: CountCompletedLessons :one
SELECT COUNT(*) FROM user_lesson_progress WHERE user_id = $1;

-- name: CountWordsLearned :one
SELECT COUNT(*) FROM flashcards WHERE user_id = $1 AND repetitions > 0;

-- name: UpdateStreak :one
UPDATE users
SET streak = $2, last_active_at = NOW()
WHERE id = $1
RETURNING *;

-- name: ResetStreak :one
UPDATE users
SET streak = 1, last_active_at = NOW()
WHERE id = $1
RETURNING *;
