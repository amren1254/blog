package handlers

import (
	"charger/backend/internal/db"
	"charger/backend/internal/models"

	"github.com/gofiber/fiber/v2"
	"github.com/google/uuid"
)

// ── List Comments ──────────────────────────────────────────────────────────

func ListComments(c *fiber.Ctx) error {
	articleID := c.Params("id")
	var comments []models.Comment
	if err := db.DB.Preload("User").
		Where("article_id = ? AND is_active = ?", articleID, true).
		Order("created_at ASC").
		Find(&comments).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Failed to fetch comments"})
	}
	return c.JSON(comments)
}

// ── Create Comment ─────────────────────────────────────────────────────────

type CommentInput struct {
	Content  string  `json:"content"`
	ParentID *string `json:"parent_id"`
}

func CreateComment(c *fiber.Ctx) error {
	articleID := c.Params("id")
	userID := c.Locals("userID").(string)

	var input CommentInput
	if err := c.BodyParser(&input); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Invalid request body"})
	}
	if input.Content == "" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Content is required"})
	}

	artID, _ := uuid.Parse(articleID)
	usrID, _ := uuid.Parse(userID)

	comment := models.Comment{
		Content:   input.Content,
		ArticleID: artID,
		UserID:    usrID,
	}

	if input.ParentID != nil && *input.ParentID != "" {
		pid, err := uuid.Parse(*input.ParentID)
		if err == nil {
			comment.ParentID = &pid
		}
	}

	if err := db.DB.Create(&comment).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Failed to create comment"})
	}

	db.DB.Preload("User").First(&comment, "id = ?", comment.ID)
	return c.Status(fiber.StatusCreated).JSON(comment)
}

// ── Delete Comment ─────────────────────────────────────────────────────────

func DeleteComment(c *fiber.Ctx) error {
	id := c.Params("id")
	userID := c.Locals("userID").(string)
	role := c.Locals("role").(string)

	var comment models.Comment
	if err := db.DB.First(&comment, "id = ?", id).Error; err != nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "Comment not found"})
	}

	if role != string(models.RoleAdmin) && comment.UserID.String() != userID {
		return c.Status(fiber.StatusForbidden).JSON(fiber.Map{"error": "Cannot delete another user's comment"})
	}

	db.DB.Delete(&comment)
	return c.JSON(fiber.Map{"message": "Comment deleted"})
}
