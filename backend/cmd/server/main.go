package main

import (
	"log"
	"os"

	"github.com/golang-migrate/migrate/v4"
	_ "github.com/golang-migrate/migrate/v4/database/postgres"
	_ "github.com/golang-migrate/migrate/v4/source/file"
	"github.com/joho/godotenv"
	"github.com/labstack/echo/v4"
	"github.com/labstack/echo/v4/middleware"
	"github.com/simonlund/spanishclass/internal/auth"
	"github.com/simonlund/spanishclass/internal/conversation"
	"github.com/simonlund/spanishclass/internal/db"
	"github.com/simonlund/spanishclass/internal/flashcards"
	"github.com/simonlund/spanishclass/internal/lessons"
	"github.com/simonlund/spanishclass/internal/progress"
)

func main() {
	if err := godotenv.Load(); err != nil {
		log.Println("No .env file found, reading from environment")
	}

	databaseURL := mustEnv("DATABASE_URL")

	// Run migrations
	m, err := migrate.New("file://migrations", databaseURL)
	if err != nil {
		log.Fatalf("migrate init: %v", err)
	}
	if err := m.Up(); err != nil && err != migrate.ErrNoChange {
		log.Fatalf("migrate up: %v", err)
	}
	log.Println("Migrations applied")

	// Connect DB
	sqlDB, queries, err := db.Open(databaseURL)
	if err != nil {
		log.Fatalf("db connect: %v", err)
	}
	defer sqlDB.Close()

	// Auth
	authSvc := auth.NewService(queries, mustEnv("JWT_SECRET"))
	authHandler := auth.NewHandler(authSvc)

	e := echo.New()
	e.HideBanner = true

	e.Use(middleware.Logger())
	e.Use(middleware.Recover())
	e.Use(middleware.CORSWithConfig(middleware.CORSConfig{
		AllowOrigins: []string{"http://localhost:3000"},
		AllowHeaders: []string{echo.HeaderOrigin, echo.HeaderContentType, echo.HeaderAuthorization},
		AllowMethods: []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
	}))

	e.GET("/health", func(c echo.Context) error {
		return c.JSON(200, map[string]string{"status": "ok"})
	})

	api := e.Group("/api")
	authHandler.Register(api.Group("/auth"))

	jwtMiddleware := authSvc.Middleware()
	lessons.NewHandler(queries).Register(api.Group("/lessons"), jwtMiddleware)
	flashcards.NewHandler(queries).Register(api.Group("/flashcards"), jwtMiddleware)
	conversation.NewHandler(queries).Register(api.Group("/conversations"), jwtMiddleware)
	progress.NewHandler(queries).Register(api.Group("/progress"), jwtMiddleware)

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	log.Printf("Starting server on :%s", port)
	if err := e.Start(":" + port); err != nil {
		log.Fatal(err)
	}
}

func mustEnv(key string) string {
	v := os.Getenv(key)
	if v == "" {
		log.Fatalf("required env var %s is not set", key)
	}
	return v
}
