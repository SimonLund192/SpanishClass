CREATE TABLE user_lesson_progress (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    lesson_id   UUID NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
    score       INT NOT NULL DEFAULT 0,
    completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, lesson_id)
);

CREATE INDEX idx_ulp_user_id ON user_lesson_progress(user_id);

CREATE TABLE flashcards (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    vocabulary_id   UUID NOT NULL REFERENCES vocabulary(id) ON DELETE CASCADE,
    due_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    interval_days   FLOAT NOT NULL DEFAULT 1,
    ease_factor     FLOAT NOT NULL DEFAULT 2.5,
    repetitions     INT NOT NULL DEFAULT 0,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, vocabulary_id)
);

CREATE INDEX idx_flashcards_user_due ON flashcards(user_id, due_at);
