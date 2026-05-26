package progress

import (
	"net/http"
	"time"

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
	g.GET("/stats", h.getStats, authMiddleware)
}

type statsDTO struct {
	Name             string `json:"name"`
	XP               int32  `json:"xp"`
	Streak           int32  `json:"streak"`
	DueCards         int64  `json:"due_cards"`
	WordsLearned     int64  `json:"words_learned"`
	LessonsCompleted int64  `json:"lessons_completed"`
	NextLessonID     string `json:"next_lesson_id"`
	NextLessonTitle  string `json:"next_lesson_title"`
	NextLessonUnit   int32  `json:"next_lesson_unit"`
}

func (h *Handler) getStats(c echo.Context) error {
	ctx := c.Request().Context()
	userID := auth.UserID(c)

	user, err := h.q.GetUserByID(ctx, userID)
	if err != nil {
		return echo.NewHTTPError(http.StatusInternalServerError, "failed to load user")
	}

	// Update streak based on last_active_at
	user = h.maybeUpdateStreak(c, user)

	dueCount, _ := h.q.CountDueFlashcards(ctx, userID)
	wordsLearned, _ := h.q.CountWordsLearned(ctx, userID)
	lessonsCompleted, _ := h.q.CountCompletedLessons(ctx, userID)

	// Find next lesson
	nextID, nextTitle, nextUnit := h.findNextLesson(c)

	return c.JSON(http.StatusOK, statsDTO{
		Name:             user.Name,
		XP:               user.Xp,
		Streak:           user.Streak,
		DueCards:         dueCount,
		WordsLearned:     wordsLearned,
		LessonsCompleted: lessonsCompleted,
		NextLessonID:     nextID,
		NextLessonTitle:  nextTitle,
		NextLessonUnit:   nextUnit,
	})
}

func (h *Handler) maybeUpdateStreak(c echo.Context, user db.User) db.User {
	ctx := c.Request().Context()
	now := time.Now()

	if !user.LastActiveAt.Valid {
		updated, err := h.q.ResetStreak(ctx, user.ID)
		if err == nil {
			return updated
		}
		return user
	}

	last := user.LastActiveAt.Time
	daysSince := int(now.Truncate(24*time.Hour).Sub(last.Truncate(24*time.Hour)).Hours() / 24)

	switch daysSince {
	case 0:
		// Already active today — touch activity without changing streak
		_ = h.q.TouchUserActivity(ctx, user.ID)
	case 1:
		// Active yesterday — increment streak
		updated, err := h.q.UpdateStreak(ctx, db.UpdateStreakParams{
			ID:     user.ID,
			Streak: user.Streak + 1,
		})
		if err == nil {
			return updated
		}
	default:
		// Missed a day — reset streak
		updated, err := h.q.ResetStreak(ctx, user.ID)
		if err == nil {
			return updated
		}
	}
	return user
}

func (h *Handler) findNextLesson(c echo.Context) (string, string, int32) {
	ctx := c.Request().Context()
	userID := auth.UserID(c)

	lessons, err := h.q.ListLessons(ctx)
	if err != nil || len(lessons) == 0 {
		return "", "", 0
	}

	progress, _ := h.q.GetLessonProgress(ctx, userID)
	completed := make(map[string]bool, len(progress))
	for _, p := range progress {
		completed[p.LessonID.String()] = true
	}

	for _, l := range lessons {
		if !completed[l.ID.String()] {
			return l.ID.String(), l.Title, l.UnitNumber
		}
	}
	return "", "All lessons complete!", 0
}
