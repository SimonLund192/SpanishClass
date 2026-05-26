CREATE TYPE lesson_type AS ENUM ('vocabulary', 'grammar', 'exercise');

CREATE TABLE lessons (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    unit_number     INT NOT NULL,
    order_in_unit   INT NOT NULL,
    title           TEXT NOT NULL,
    type            lesson_type NOT NULL,
    content         JSONB NOT NULL DEFAULT '{}',
    estimated_minutes INT NOT NULL DEFAULT 15,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (unit_number, order_in_unit)
);

CREATE TABLE vocabulary (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lesson_id           UUID NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
    spanish             TEXT NOT NULL,
    english             TEXT NOT NULL,
    phonetic            TEXT NOT NULL DEFAULT '',
    audio_cache         TEXT,
    part_of_speech      TEXT NOT NULL DEFAULT '',
    example_sentence_es TEXT NOT NULL DEFAULT '',
    example_sentence_en TEXT NOT NULL DEFAULT '',
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_vocabulary_lesson_id ON vocabulary(lesson_id);
