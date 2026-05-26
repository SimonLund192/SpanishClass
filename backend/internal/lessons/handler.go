package lessons

import (
	"encoding/json"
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
	g.GET("", h.listLessons, authMiddleware)
	g.GET("/progress", h.getProgress, authMiddleware)
	g.GET("/:id", h.getLesson, authMiddleware)
	g.POST("/:id/complete", h.completeLesson, authMiddleware)
}

// lessonDTO is what we send to the client.
type lessonDTO struct {
	ID               string          `json:"id"`
	UnitNumber       int32           `json:"unit_number"`
	OrderInUnit      int32           `json:"order_in_unit"`
	Title            string          `json:"title"`
	Type             string          `json:"type"`
	Content          json.RawMessage `json:"content"`
	EstimatedMinutes int32           `json:"estimated_minutes"`
}

type lessonDetailDTO struct {
	lessonDTO
	Vocabulary []vocabDTO `json:"vocabulary"`
}

type vocabDTO struct {
	ID               string `json:"id"`
	Spanish          string `json:"spanish"`
	English          string `json:"english"`
	Phonetic         string `json:"phonetic"`
	PartOfSpeech     string `json:"part_of_speech"`
	ExampleSentenceEs string `json:"example_sentence_es"`
	ExampleSentenceEn string `json:"example_sentence_en"`
}

type progressDTO struct {
	LessonID       string `json:"lesson_id"`
	Score          int32  `json:"score"`
	CorrectCount   int32  `json:"correct_count"`
	TotalExercises int32  `json:"total_exercises"`
	CompletedAt    string `json:"completed_at"`
}

func (h *Handler) listLessons(c echo.Context) error {
	lessons, err := h.q.ListLessons(c.Request().Context())
	if err != nil {
		return echo.NewHTTPError(http.StatusInternalServerError, "failed to load lessons")
	}
	dtos := make([]lessonDTO, 0, len(lessons))
	for _, l := range lessons {
		dtos = append(dtos, toDTO(l))
	}
	return c.JSON(http.StatusOK, dtos)
}

func (h *Handler) getProgress(c echo.Context) error {
	userID := auth.UserID(c)
	rows, err := h.q.GetLessonProgress(c.Request().Context(), userID)
	if err != nil {
		return echo.NewHTTPError(http.StatusInternalServerError, "failed to load progress")
	}
	dtos := make([]progressDTO, 0, len(rows))
	for _, r := range rows {
		dtos = append(dtos, progressDTO{
			LessonID:       r.LessonID.String(),
			Score:          r.Score,
			CorrectCount:   r.CorrectCount,
			TotalExercises: r.TotalExercises,
			CompletedAt:    r.CompletedAt.Format("2006-01-02T15:04:05Z"),
		})
	}
	return c.JSON(http.StatusOK, dtos)
}

func (h *Handler) getLesson(c echo.Context) error {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		return echo.NewHTTPError(http.StatusBadRequest, "invalid lesson id")
	}
	lesson, err := h.q.GetLesson(c.Request().Context(), id)
	if err != nil {
		return echo.NewHTTPError(http.StatusNotFound, "lesson not found")
	}
	vocab, err := h.q.ListVocabularyByLesson(c.Request().Context(), id)
	if err != nil {
		return echo.NewHTTPError(http.StatusInternalServerError, "failed to load vocabulary")
	}
	vdtos := make([]vocabDTO, 0, len(vocab))
	for _, v := range vocab {
		vdtos = append(vdtos, vocabDTO{
			ID:                v.ID.String(),
			Spanish:           v.Spanish,
			English:           v.English,
			Phonetic:          v.Phonetic,
			PartOfSpeech:      v.PartOfSpeech,
			ExampleSentenceEs: v.ExampleSentenceEs,
			ExampleSentenceEn: v.ExampleSentenceEn,
		})
	}
	return c.JSON(http.StatusOK, lessonDetailDTO{lessonDTO: toDTO(lesson), Vocabulary: vdtos})
}

func (h *Handler) completeLesson(c echo.Context) error {
	userID := auth.UserID(c)
	lessonID, err := uuid.Parse(c.Param("id"))
	if err != nil {
		return echo.NewHTTPError(http.StatusBadRequest, "invalid lesson id")
	}

	var body struct {
		Score          int32 `json:"score"`
		CorrectCount   int32 `json:"correct_count"`
		TotalExercises int32 `json:"total_exercises"`
	}
	if err := c.Bind(&body); err != nil {
		body.Score = 100
	}

	progress, err := h.q.UpsertLessonProgress(c.Request().Context(), db.UpsertLessonProgressParams{
		UserID:         userID,
		LessonID:       lessonID,
		Score:          body.Score,
		CorrectCount:   body.CorrectCount,
		TotalExercises: body.TotalExercises,
	})
	if err != nil {
		return echo.NewHTTPError(http.StatusInternalServerError, "failed to save progress")
	}

	// Award XP for completing a lesson (+50 per completion)
	if _, err := h.q.UpdateUserXP(c.Request().Context(), db.UpdateUserXPParams{
		ID:  userID,
		Xp: 50,
	}); err != nil {
		// Non-fatal: log but don't fail the request
		c.Logger().Errorf("update xp: %v", err)
	}

	// Add vocabulary to flashcard deck
	vocab, _ := h.q.ListVocabularyByLesson(c.Request().Context(), lessonID)
	for _, v := range vocab {
		_, _ = h.q.UpsertFlashcard(c.Request().Context(), db.UpsertFlashcardParams{
			UserID:       userID,
			VocabularyID: v.ID,
		})
	}

	return c.JSON(http.StatusOK, map[string]interface{}{
		"lesson_id":    progress.LessonID.String(),
		"score":        progress.Score,
		"completed_at": progress.CompletedAt.Format("2006-01-02T15:04:05Z"),
		"xp_awarded":   50,
	})
}

func toDTO(l db.Lesson) lessonDTO {
	return lessonDTO{
		ID:               l.ID.String(),
		UnitNumber:       l.UnitNumber,
		OrderInUnit:      l.OrderInUnit,
		Title:            l.Title,
		Type:             string(l.Type),
		Content:          json.RawMessage(l.Content),
		EstimatedMinutes: l.EstimatedMinutes,
	}
}
