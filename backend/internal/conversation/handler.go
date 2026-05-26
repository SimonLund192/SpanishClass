package conversation

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"os"
	"strings"

	"github.com/google/uuid"
	"github.com/labstack/echo/v4"
	"github.com/openai/openai-go"
	"github.com/openai/openai-go/option"
	"github.com/simonlund/spanishclass/internal/auth"
	"github.com/simonlund/spanishclass/internal/db"
	"github.com/sqlc-dev/pqtype"
)

const systemPrompt = `You are Sofía, a warm and encouraging Spanish tutor. Your job is to help the user practice conversational Spanish.

Rules:
1. ALWAYS respond in Spanish, no matter what the user says.
2. Keep your responses concise — 2-4 sentences is ideal.
3. If the user writes in English (not using /help), gently encourage them to try in Spanish first, but still reply in Spanish.
4. If the user types /help, respond briefly in English with a helpful explanation, then continue in Spanish.
5. Adapt your vocabulary to a beginner (A1-A2) level unless the user clearly demonstrates higher proficiency.
6. If the user made a grammar or vocabulary mistake, append a correction block EXACTLY in this format at the very end of your response (with no text after it):
   [[CORRECTION:{"original":"<wrong phrase>","corrected":"<correct phrase>","explanation":"<brief English explanation>"}]]
   Only include ONE correction per message, for the most important error. If there are no errors, do not include the block.
7. Be warm, encouraging, and patient. Learning a language takes time.`

type Handler struct {
	q      db.Querier
	openai openai.Client
}

func NewHandler(q db.Querier) *Handler {
	client := openai.NewClient(option.WithAPIKey(os.Getenv("OPENAI_API_KEY")))
	return &Handler{q: q, openai: client}
}

func (h *Handler) Register(g *echo.Group, authMiddleware echo.MiddlewareFunc) {
	g.POST("", h.createConversation, authMiddleware)
	g.GET("", h.listConversations, authMiddleware)
	g.GET("/:id/messages", h.listMessages, authMiddleware)
	g.POST("/:id/messages", h.sendMessage, authMiddleware)
}

func (h *Handler) createConversation(c echo.Context) error {
	userID := auth.UserID(c)
	var body struct {
		Topic string `json:"topic"`
	}
	_ = c.Bind(&body)
	if body.Topic == "" {
		body.Topic = "general"
	}
	conv, err := h.q.CreateConversation(c.Request().Context(), db.CreateConversationParams{
		UserID: userID,
		Topic:  body.Topic,
	})
	if err != nil {
		return echo.NewHTTPError(http.StatusInternalServerError, "failed to create conversation")
	}
	return c.JSON(http.StatusCreated, map[string]string{
		"id":    conv.ID.String(),
		"topic": conv.Topic,
	})
}

func (h *Handler) listConversations(c echo.Context) error {
	userID := auth.UserID(c)
	convs, err := h.q.ListConversations(c.Request().Context(), userID)
	if err != nil {
		return echo.NewHTTPError(http.StatusInternalServerError, "failed to list conversations")
	}
	type convDTO struct {
		ID        string `json:"id"`
		Topic     string `json:"topic"`
		CreatedAt string `json:"created_at"`
	}
	dtos := make([]convDTO, 0, len(convs))
	for _, conv := range convs {
		dtos = append(dtos, convDTO{
			ID:        conv.ID.String(),
			Topic:     conv.Topic,
			CreatedAt: conv.CreatedAt.Format("2006-01-02T15:04:05Z"),
		})
	}
	return c.JSON(http.StatusOK, dtos)
}

func (h *Handler) listMessages(c echo.Context) error {
	userID := auth.UserID(c)
	convID, err := uuid.Parse(c.Param("id"))
	if err != nil {
		return echo.NewHTTPError(http.StatusBadRequest, "invalid conversation id")
	}
	// Verify ownership
	if _, err := h.q.GetConversation(c.Request().Context(), db.GetConversationParams{
		ID: convID, UserID: userID,
	}); err != nil {
		return echo.NewHTTPError(http.StatusNotFound, "conversation not found")
	}
	msgs, err := h.q.ListMessages(c.Request().Context(), convID)
	if err != nil {
		return echo.NewHTTPError(http.StatusInternalServerError, "failed to load messages")
	}
	type msgDTO struct {
		ID         string          `json:"id"`
		Role       string          `json:"role"`
		Content    string          `json:"content"`
		Correction json.RawMessage `json:"correction,omitempty"`
		CreatedAt  string          `json:"created_at"`
	}
	dtos := make([]msgDTO, 0, len(msgs))
	for _, m := range msgs {
		dto := msgDTO{
			ID:        m.ID.String(),
			Role:      string(m.Role),
			Content:   m.Content,
			CreatedAt: m.CreatedAt.Format("2006-01-02T15:04:05Z"),
		}
		if m.Correction.Valid {
			dto.Correction = json.RawMessage(m.Correction.RawMessage)
		}
		dtos = append(dtos, dto)
	}
	return c.JSON(http.StatusOK, dtos)
}

func (h *Handler) sendMessage(c echo.Context) error {
	userID := auth.UserID(c)
	convID, err := uuid.Parse(c.Param("id"))
	if err != nil {
		return echo.NewHTTPError(http.StatusBadRequest, "invalid conversation id")
	}
	if _, err := h.q.GetConversation(c.Request().Context(), db.GetConversationParams{
		ID: convID, UserID: userID,
	}); err != nil {
		return echo.NewHTTPError(http.StatusNotFound, "conversation not found")
	}

	var body struct {
		Content string `json:"content"`
	}
	if err := c.Bind(&body); err != nil || strings.TrimSpace(body.Content) == "" {
		return echo.NewHTTPError(http.StatusBadRequest, "content is required")
	}

	// Save user message
	if _, err := h.q.CreateMessage(c.Request().Context(), db.CreateMessageParams{
		ConversationID: convID,
		Role:           db.MessageRoleUser,
		Content:        body.Content,
	}); err != nil {
		return echo.NewHTTPError(http.StatusInternalServerError, "failed to save message")
	}

	// Build message history for OpenAI
	history, _ := h.q.ListMessages(c.Request().Context(), convID)
	oaiMessages := []openai.ChatCompletionMessageParamUnion{
		openai.SystemMessage(systemPrompt),
	}
	for _, m := range history {
		if m.Role == db.MessageRoleUser {
			oaiMessages = append(oaiMessages, openai.UserMessage(m.Content))
		} else {
			oaiMessages = append(oaiMessages, openai.AssistantMessage(m.Content))
		}
	}

	// Set SSE headers
	w := c.Response()
	w.Header().Set("Content-Type", "text/event-stream")
	w.Header().Set("Cache-Control", "no-cache")
	w.Header().Set("Connection", "keep-alive")
	w.WriteHeader(http.StatusOK)

	// Stream from OpenAI
	fullResponse, correction := h.stream(c.Request().Context(), oaiMessages, w)

	// Save assistant message to DB
	var correctionJSON pqtype.NullRawMessage
	if correction != "" {
		correctionJSON = pqtype.NullRawMessage{RawMessage: json.RawMessage(correction), Valid: true}
	}
	if _, err := h.q.CreateMessage(c.Request().Context(), db.CreateMessageParams{
		ConversationID: convID,
		Role:           db.MessageRoleAssistant,
		Content:        fullResponse,
		Correction:     correctionJSON,
	}); err != nil {
		c.Logger().Errorf("save assistant message: %v", err)
	}

	// Award XP for conversation
	_, _ = h.q.UpdateUserXP(c.Request().Context(), db.UpdateUserXPParams{ID: userID, Xp: 15})

	return nil
}

// stream writes SSE events for each token, returns the full cleaned response and correction JSON.
func (h *Handler) stream(ctx context.Context, messages []openai.ChatCompletionMessageParamUnion, w http.ResponseWriter) (string, string) {
	flusher, canFlush := w.(http.Flusher)

	writeEvent := func(data string) {
		fmt.Fprintf(w, "data: %s\n\n", data)
		if canFlush {
			flusher.Flush()
		}
	}

	stream := h.openai.Chat.Completions.NewStreaming(ctx, openai.ChatCompletionNewParams{
		Model:    openai.ChatModel("gpt-5.4"),
		Messages: messages,
	})

	var sb strings.Builder
	for stream.Next() {
		chunk := stream.Current()
		if len(chunk.Choices) > 0 {
			token := chunk.Choices[0].Delta.Content
			if token != "" {
				sb.WriteString(token)
				b, _ := json.Marshal(map[string]string{"type": "token", "content": token})
				writeEvent(string(b))
			}
		}
	}
	if err := stream.Err(); err != nil {
		b, _ := json.Marshal(map[string]string{"type": "error", "content": "Streaming error"})
		writeEvent(string(b))
		return sb.String(), ""
	}

	full := sb.String()
	cleaned, correction := extractCorrection(full)

	// Send done event with correction if any
	donePayload := map[string]interface{}{"type": "done"}
	if correction != "" {
		donePayload["correction"] = json.RawMessage(correction)
	}
	b, _ := json.Marshal(donePayload)
	writeEvent(string(b))

	return cleaned, correction
}

// extractCorrection parses [[CORRECTION:{...}]] from the response.
// Returns (cleanedResponse, correctionJSON).
func extractCorrection(response string) (string, string) {
	const marker = "[[CORRECTION:"
	idx := strings.LastIndex(response, marker)
	if idx == -1 {
		return strings.TrimSpace(response), ""
	}
	end := strings.LastIndex(response, "]]")
	if end == -1 || end < idx {
		return strings.TrimSpace(response), ""
	}
	jsonStr := response[idx+len(marker) : end]
	// Validate it's valid JSON
	var v interface{}
	if err := json.Unmarshal([]byte(jsonStr), &v); err != nil {
		return strings.TrimSpace(response), ""
	}
	cleaned := strings.TrimSpace(response[:idx])
	return cleaned, jsonStr
}

