package handlers

import (
	"charger/backend/internal/db"
	"charger/backend/internal/models"

	"github.com/gofiber/fiber/v2"
)

// ── List Categories ────────────────────────────────────────────────────────

func ListCategories(c *fiber.Ctx) error {
	var categories []models.Category
	if err := db.DB.Find(&categories).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Failed to fetch categories"})
	}
	return c.JSON(categories)
}

// ── Create Category ────────────────────────────────────────────────────────

type CategoryInput struct {
	Name        string `json:"name"`
	Description string `json:"description"`
	Color       string `json:"color"`
}

func CreateCategory(c *fiber.Ctx) error {
	var input CategoryInput
	if err := c.BodyParser(&input); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Invalid request body"})
	}
	if input.Name == "" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Name is required"})
	}

	category := models.Category{
		Name:        input.Name,
		Slug:        slugify(input.Name),
		Description: input.Description,
		Color:       input.Color,
	}
	if category.Color == "" {
		category.Color = "#C8002D"
	}

	if err := db.DB.Create(&category).Error; err != nil {
		return c.Status(fiber.StatusConflict).JSON(fiber.Map{"error": "Category already exists"})
	}
	return c.Status(fiber.StatusCreated).JSON(category)
}

// ── List Tags ──────────────────────────────────────────────────────────────

func ListTags(c *fiber.Ctx) error {
	var tags []models.Tag
	if err := db.DB.Find(&tags).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Failed to fetch tags"})
	}
	return c.JSON(tags)
}

// ── Create Tag ─────────────────────────────────────────────────────────────

type TagInput struct {
	Name string `json:"name"`
}

func CreateTag(c *fiber.Ctx) error {
	var input TagInput
	if err := c.BodyParser(&input); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Invalid request body"})
	}
	if input.Name == "" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Name is required"})
	}

	tag := models.Tag{Name: input.Name, Slug: slugify(input.Name)}
	if err := db.DB.Create(&tag).Error; err != nil {
		return c.Status(fiber.StatusConflict).JSON(fiber.Map{"error": "Tag already exists"})
	}
	return c.Status(fiber.StatusCreated).JSON(tag)
}
