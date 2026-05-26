-- name: GetDueFlashcards :many
SELECT f.*, v.spanish, v.english, v.phonetic, v.audio_cache,
       v.part_of_speech, v.example_sentence_es, v.example_sentence_en
FROM flashcards f
JOIN vocabulary v ON v.id = f.vocabulary_id
WHERE f.user_id = $1 AND f.due_at <= NOW()
ORDER BY f.due_at
LIMIT $2;

-- name: CountDueFlashcards :one
SELECT COUNT(*) FROM flashcards
WHERE user_id = $1 AND due_at <= NOW();

-- name: UpsertFlashcard :one
INSERT INTO flashcards (user_id, vocabulary_id)
VALUES ($1, $2)
ON CONFLICT (user_id, vocabulary_id) DO NOTHING
RETURNING *;

-- name: UpdateFlashcardSRS :one
UPDATE flashcards
SET due_at = $2, interval_days = $3, ease_factor = $4, repetitions = $5
WHERE id = $1
RETURNING *;
