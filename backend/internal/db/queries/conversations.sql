-- name: CreateConversation :one
INSERT INTO conversations (user_id, topic)
VALUES ($1, $2)
RETURNING *;

-- name: GetConversation :one
SELECT * FROM conversations WHERE id = $1 AND user_id = $2 LIMIT 1;

-- name: ListConversations :many
SELECT * FROM conversations WHERE user_id = $1 ORDER BY created_at DESC LIMIT 20;

-- name: CreateMessage :one
INSERT INTO messages (conversation_id, role, content, correction)
VALUES ($1, $2, $3, $4)
RETURNING *;

-- name: ListMessages :many
SELECT * FROM messages WHERE conversation_id = $1 ORDER BY created_at;
