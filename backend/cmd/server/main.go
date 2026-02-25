package main

import (
	"log"
	"os"
	"strings"

	"charger/backend/internal/auth"
	"charger/backend/internal/db"
	"charger/backend/internal/handlers"
	"charger/backend/internal/middleware"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"
	"github.com/gofiber/fiber/v2/middleware/logger"
	"github.com/gofiber/fiber/v2/middleware/recover"
	"github.com/joho/godotenv"
)

func main() {
	// Load .env
	if err := godotenv.Load(); err != nil {
		log.Println("No .env file found, using environment variables")
	}

	// Connect database
	db.Connect()

	// Setup OAuth providers
	auth.SetupOAuth()

	// Create Fiber app
	app := fiber.New(fiber.Config{
		AppName:   "Charger API",
		BodyLimit: 10 * 1024 * 1024, // 10MB
	})

	// ── Global Middleware ─────────────────────────────────────────────────
	app.Use(recover.New())
	app.Use(logger.New())

	// CORS
	allowedOrigins := os.Getenv("ALLOWED_ORIGINS")
	if allowedOrigins == "" {
		allowedOrigins = "http://localhost:5173"
	}
	app.Use(cors.New(cors.Config{
		AllowOrigins:     strings.Join(strings.Split(allowedOrigins, ","), ","),
		AllowHeaders:     "Origin, Content-Type, Accept, Authorization",
		AllowMethods:     "GET, POST, PUT, DELETE, OPTIONS",
		AllowCredentials: true,
	}))

	// Serve uploaded files
	app.Static("/uploads", "./uploads")

	// ── Routes ────────────────────────────────────────────────────────────
	api := app.Group("/api")

	// Health
	api.Get("/health", func(c *fiber.Ctx) error {
		return c.JSON(fiber.Map{"status": "ok", "app": "Charger"})
	})

	// ── Auth Routes ────────────────────────────────────────────────────────
	authRoutes := api.Group("/auth")
	authRoutes.Post("/register", handlers.Register)
	authRoutes.Post("/login", handlers.Login)
	authRoutes.Post("/logout", handlers.Logout)
	authRoutes.Post("/refresh", handlers.Refresh)
	authRoutes.Get("/me", middleware.Protected(), handlers.GetMe)

	// Public User Profile
	api.Get("/users/:username", handlers.GetUserProfile)

	// OAuth2
	authRoutes.Get("/oauth/:provider/begin", func(c *fiber.Ctx) error {
		return c.JSON(fiber.Map{
			"message":  "Redirect your browser to the provider",
			"provider": c.Params("provider"),
		})
	})
	authRoutes.Get("/oauth/google/callback", handlers.OAuthCallback("google"))
	authRoutes.Get("/oauth/twitter/callback", handlers.OAuthCallback("twitter"))

	// ── Article Routes ─────────────────────────────────────────────────────
	articleRoutes := api.Group("/articles")
	articleRoutes.Get("/", handlers.ListArticles)
	articleRoutes.Get("/:slug", handlers.GetArticle)
	articleRoutes.Post("/",
		middleware.Protected(),
		middleware.RequireRole("author", "admin"),
		handlers.CreateArticle,
	)
	articleRoutes.Put("/:id",
		middleware.Protected(),
		middleware.RequireRole("author", "admin"),
		handlers.UpdateArticle,
	)
	articleRoutes.Delete("/:id",
		middleware.Protected(),
		middleware.RequireRole("editor", "admin"),
		handlers.DeleteArticle,
	)

	// Comments nested under articles
	articleRoutes.Get("/:id/comments", handlers.ListComments)
	articleRoutes.Post("/:id/comments",
		middleware.Protected(),
		handlers.CreateComment,
	)

	// ── Category & Tag Routes ──────────────────────────────────────────────
	api.Get("/categories", handlers.ListCategories)
	api.Post("/categories",
		middleware.Protected(),
		middleware.RequireRole("editor", "admin"),
		handlers.CreateCategory,
	)
	api.Get("/tags", handlers.ListTags)
	api.Post("/tags",
		middleware.Protected(),
		middleware.RequireRole("editor", "admin"),
		handlers.CreateTag,
	)

	// ── Comment Routes ─────────────────────────────────────────────────────
	api.Delete("/comments/:id",
		middleware.Protected(),
		handlers.DeleteComment,
	)

	// ── Upload ─────────────────────────────────────────────────────────────
	api.Post("/upload",
		middleware.Protected(),
		middleware.RequireRole("author", "admin"),
		handlers.UploadImage,
	)

	// ── Start Server ───────────────────────────────────────────────────────
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	log.Printf("🚀 Charger API running on http://localhost:%s", port)
	log.Fatal(app.Listen(":" + port))
}
