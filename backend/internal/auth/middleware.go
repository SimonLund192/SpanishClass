package auth

import (
	"net/http"
	"strings"

	"github.com/google/uuid"
	"github.com/labstack/echo/v4"
)

const ContextKeyUserID = "userID"

// Middleware returns an Echo middleware that validates the Bearer JWT.
// On success it stores the userID (uuid.UUID) in the context under ContextKeyUserID.
func (s *Service) Middleware() echo.MiddlewareFunc {
	return func(next echo.HandlerFunc) echo.HandlerFunc {
		return func(c echo.Context) error {
			header := c.Request().Header.Get("Authorization")
			if !strings.HasPrefix(header, "Bearer ") {
				return echo.NewHTTPError(http.StatusUnauthorized, "missing or invalid authorization header")
			}
			tokenStr := strings.TrimPrefix(header, "Bearer ")

			claims, err := s.ParseToken(tokenStr)
			if err != nil {
				return echo.NewHTTPError(http.StatusUnauthorized, "invalid or expired token")
			}

			c.Set(ContextKeyUserID, claims.UserID)
			return next(c)
		}
	}
}

// UserID extracts the authenticated user's ID from the Echo context.
// Panics if the middleware was not applied — call only in protected routes.
func UserID(c echo.Context) uuid.UUID {
	return c.Get(ContextKeyUserID).(uuid.UUID)
}
