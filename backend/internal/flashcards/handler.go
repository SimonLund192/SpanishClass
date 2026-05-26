package flashcards

import (
	"net/http"

	"github.com/google/uuid"
	"github.com/labstack/echo/v4"
	"github.com/simonlund/spanishclass/internal/auth"
	"github.com/simonlund/spanishclass/internal/db"
)

type Handler struct {
	q db.Querier
}

func NewHandler(q db.Querier) *Handler {
	return &Handler{q: q}
}

func (h *Handler) Register(g *echo.Group, authMiddleware echo.MiddlewareFunc) {
	g.GET("/due", h.getDue, authMiddleware)
	g.POST("/:id/review", h.review, authMiddleware)
}

type dueCardDTO struct {
	ID                string  `json:"id"`
	Spanish           string  `json:"spanish"`
	English           string  `json:"english"`
	Phonetic          string  `json:"phonetic"`
	PartOfSpeech      string  `json:"part_of_speech"`
	ExampleSentenceEs string  `json:"example_sentence_es"`
	ExampleSentenceEn string  `json:"example_sentence_en"`
	IntervalDays      float64 `json:"interval_days"`
	EaseFactor        float64 `json:"ease_factor"`
	Repetitions       int32   `json:"repetitions"`
	// Precomputed labels for the rating buttons
	LabelAgain string `json:"label_again"`
	LabelHard  string `json:"label_hard"`
	LabelGood  string `json:"label_good"`
	LabelEasy  string `json:"label_easy"`
}

func (h *Handler) getDue(c echo.Context) error {
	userID := auth.UserID(c)
	rows, err := h.q.GetDueFlashcards(c.Request().Context(), db.GetDueFlashcardsParams{
		UserID: userID,
		Limit:  int32(50),
	})
	if err != nil {
		return echo.NewHTTPError(http.StatusInternalServerError, "failed to load flashcards")
	}

	dtos := make([]dueCardDTO, 0, len(rows))
	for _, r := range rows {
		dtos = append(dtos, dueCardDTO{
			ID:                r.ID.String(),
			Spanish:           r.Spanish,
			English:           r.English,
			Phonetic:          r.Phonetic,
			PartOfSpeech:      r.PartOfSpeech,
			ExampleSentenceEs: r.ExampleSentenceEs,
			ExampleSentenceEn: r.ExampleSentenceEn,
			IntervalDays:      r.IntervalDays,
			EaseFactor:        r.EaseFactor,
			Repetitions:       int32(r.Repetitions),
			LabelAgain:        NextIntervalLabel(r.IntervalDays, r.EaseFactor, int32(r.Repetitions), RatingAgain),
			LabelHard:         NextIntervalLabel(r.IntervalDays, r.EaseFactor, int32(r.Repetitions), RatingHard),
			LabelGood:         NextIntervalLabel(r.IntervalDays, r.EaseFactor, int32(r.Repetitions), RatingGood),
			LabelEasy:         NextIntervalLabel(r.IntervalDays, r.EaseFactor, int32(r.Repetitions), RatingEasy),
		})
	}
	return c.JSON(http.StatusOK, dtos)
}

type reviewRequest struct {
	Rating int `json:"rating"` // 0–3
}

func (h *Handler) review(c echo.Context) error {
	cardID, err := uuid.Parse(c.Param("id"))
	if err != nil {
		return echo.NewHTTPError(http.StatusBadRequest, "invalid card id")
	}

	var req reviewRequest
	if err := c.Bind(&req); err != nil || req.Rating < 0 || req.Rating > 3 {
		return echo.NewHTTPError(http.StatusBadRequest, "rating must be 0–3")
	}

	// We need the current card state to compute next interval.
	// GetDueFlashcards already returned it; the client sends the card ID and rating.
	// Fetch from DB to get current SRS state.
	userID := auth.UserID(c)
	rows, err := h.q.GetDueFlashcards(c.Request().Context(), db.GetDueFlashcardsParams{
		UserID: userID,
		Limit:  int32(200),
	})
	if err != nil {
		return echo.NewHTTPError(http.StatusInternalServerError, "failed to load card")
	}

	var found *db.GetDueFlashcardsRow
	for i := range rows {
		if rows[i].ID == cardID {
			found = &rows[i]
			break
		}
	}
	if found == nil {
		return echo.NewHTTPError(http.StatusNotFound, "card not found or not due")
	}

	result := Calculate(found.IntervalDays, found.EaseFactor, int32(found.Repetitions), Rating(req.Rating))

	updated, err := h.q.UpdateFlashcardSRS(c.Request().Context(), db.UpdateFlashcardSRSParams{
		ID:           cardID,
		DueAt:        result.DueAt,
		IntervalDays: result.IntervalDays,
		EaseFactor:   result.EaseFactor,
		Repetitions:  result.Repetitions,
	})
	if err != nil {
		return echo.NewHTTPError(http.StatusInternalServerError, "failed to update card")
	}

	// Award XP: 5 per correct review (rating >= 2)
	if req.Rating >= 2 {
		_ = awardXP(c, h.q, userID, 5)
	}

	return c.JSON(http.StatusOK, map[string]interface{}{
		"id":            updated.ID.String(),
		"interval_days": updated.IntervalDays,
		"due_at":        updated.DueAt.Format("2006-01-02T15:04:05Z"),
	})
}

func awardXP(c echo.Context, q db.Querier, userID uuid.UUID, amount int32) error {
	_, err := q.UpdateUserXP(c.Request().Context(), db.UpdateUserXPParams{
		ID: userID,
		Xp: amount,
	})
	return err
}
