-- name: CreateUser :one
INSERT INTO users (email, password_hash, name)
VALUES ($1, $2, $3)
RETURNING *;

-- name: GetUserByEmail :one
SELECT * FROM users WHERE email = $1 LIMIT 1;

-- name: GetUserByID :one
SELECT * FROM users WHERE id = $1 LIMIT 1;

-- name: UpdateUserXP :one
UPDATE users SET xp = xp + $2, last_active_at = NOW()
WHERE id = $1
RETURNING *;

-- name: UpdateUserStreak :one
UPDATE users SET streak = $2, last_active_at = NOW()
WHERE id = $1
RETURNING *;

-- name: TouchUserActivity :exec
UPDATE users SET last_active_at = NOW() WHERE id = $1;
