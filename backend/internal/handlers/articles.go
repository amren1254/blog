package handlers

import (
	"fmt"
	"math"
	"regexp"
	"strings"
	"time"

	"charger/backend/internal/db"
	"charger/backend/internal/models"

	"github.com/gofiber/fiber/v2"
	"github.com/google/uuid"
)

// ── List Articles ─────────────────────────────────────────────────────────

func ListArticles(c *fiber.Ctx) error {
	page := c.QueryInt("page", 1)
	limit := c.QueryInt("limit", 12)
	status := c.Query("status", "published")
	category := c.Query("category")
	tagSlug := c.Query("tag")
	search := c.Query("q")
	featured := c.QueryBool("featured")
	contentType := c.Query("content_type") // "blog" | "" (all)
	author := c.Query("author")            // username string

	offset := (page - 1) * limit

	query := db.DB.Model(&models.Article{}).
		Preload("Author").
		Preload("Category").
		Preload("Tags").
		Where("status = ?", status)

	if contentType != "" {
		query = query.Where("content_type = ?", contentType)
	}
	if author != "" {
		query = query.Joins("JOIN users ON users.id = articles.author_id").
			Where("users.username = ?", author)
	}
	if category != "" {
		query = query.Joins("JOIN categories ON categories.id = articles.category_id").
			Where("categories.slug = ?", category)
	}
	if tagSlug != "" {
		query = query.Joins("JOIN article_tags ON article_tags.article_id = articles.id").
			Joins("JOIN tags ON tags.id = article_tags.tag_id").
			Where("tags.slug = ?", tagSlug)
	}
	if search != "" {
		query = query.Where("articles.title ILIKE ? OR articles.excerpt ILIKE ?",
			"%"+search+"%", "%"+search+"%")
	}
	if featured {
		query = query.Where("is_featured = ?", true)
	}

	var total int64
	query.Count(&total)

	var articles []models.Article
	if err := query.Order("articles.created_at DESC").Offset(offset).Limit(limit).Find(&articles).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Failed to fetch articles"})
	}

	return c.JSON(fiber.Map{
		"articles":    articles,
		"total":       total,
		"page":        page,
		"limit":       limit,
		"total_pages": int(math.Ceil(float64(total) / float64(limit))),
	})
}

// ── Get Single Article ────────────────────────────────────────────────────

func GetArticle(c *fiber.Ctx) error {
	slug := c.Params("slug")
	var article models.Article
	if err := db.DB.Preload("Author").Preload("Category").Preload("Tags").
		Where("slug = ? AND status = ?", slug, "published").
		First(&article).Error; err != nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "Article not found"})
	}
	// Increment view count
	db.DB.Model(&article).UpdateColumn("views", article.Views+1)

	return c.JSON(article)
}

// ── Create Article ────────────────────────────────────────────────────────

type ArticleInput struct {
	Title       string   `json:"title"`
	Excerpt     string   `json:"excerpt"`
	Content     string   `json:"content"`
	CoverImage  string   `json:"cover_image"`
	Status      string   `json:"status"` // draft | published
	CategoryID  uint     `json:"category_id"`
	Tags        []string `json:"tags"` // tag slugs
	IsFeatured  bool     `json:"is_featured"`
	ContentType string   `json:"content_type"` // blog
}

func CreateArticle(c *fiber.Ctx) error {
	authorID := c.Locals("userID").(string)

	var input ArticleInput
	if err := c.BodyParser(&input); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Invalid request body"})
	}

	if input.Title == "" || input.Content == "" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Title and content are required"})
	}

	uid, _ := uuid.Parse(authorID)
	slug := slugify(input.Title)
	// Ensure unique slug
	var count int64
	db.DB.Model(&models.Article{}).Where("slug LIKE ?", slug+"%").Count(&count)
	if count > 0 {
		slug = fmt.Sprintf("%s-%d", slug, count+1)
	}

	status := models.ArticleStatus(input.Status)
	if status == "" {
		status = models.StatusDraft
	}

	var publishedAt *time.Time
	if status == models.StatusPublished {
		t := time.Now()
		publishedAt = &t
	}

	// Treat category_id=0 as nil (no category) to avoid FK constraint violation
	var categoryID *uint
	if input.CategoryID != 0 {
		cid := input.CategoryID
		categoryID = &cid
	}

	contentType := models.ContentType(input.ContentType)
	if contentType == "" {
		contentType = models.ContentTypeBlog
	}

	article := models.Article{
		Title:       input.Title,
		Slug:        slug,
		Excerpt:     input.Excerpt,
		Content:     input.Content,
		CoverImage:  input.CoverImage,
		Status:      status,
		AuthorID:    uid,
		CategoryID:  categoryID,
		IsFeatured:  input.IsFeatured,
		ContentType: contentType,
		PublishedAt: publishedAt,
	}

	if err := db.DB.Create(&article).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Failed to create article"})
	}

	// Associate tags
	if len(input.Tags) > 0 {
		var tags []models.Tag
		db.DB.Where("slug IN ?", input.Tags).Find(&tags)
		db.DB.Model(&article).Association("Tags").Replace(tags)
	}

	db.DB.Preload("Author").Preload("Category").Preload("Tags").First(&article, "id = ?", article.ID)
	return c.Status(fiber.StatusCreated).JSON(article)
}

// ── Update Article ────────────────────────────────────────────────────────

func UpdateArticle(c *fiber.Ctx) error {
	id := c.Params("id")
	userID := c.Locals("userID").(string)
	role := c.Locals("role").(string)

	var article models.Article
	if err := db.DB.First(&article, "id = ?", id).Error; err != nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "Article not found"})
	}

	// Only admin can edit any article; authors can only edit their own
	if role == string(models.RoleAuthor) && article.AuthorID.String() != userID {
		return c.Status(fiber.StatusForbidden).JSON(fiber.Map{"error": "Cannot edit another author's article"})
	}

	var input ArticleInput
	if err := c.BodyParser(&input); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Invalid request body"})
	}

	if input.Title != "" {
		article.Title = input.Title
	}
	if input.Excerpt != "" {
		article.Excerpt = input.Excerpt
	}
	if input.Content != "" {
		article.Content = input.Content
	}
	if input.CoverImage != "" {
		article.CoverImage = input.CoverImage
	}
	if input.Status != "" {
		article.Status = models.ArticleStatus(input.Status)
		if article.Status == models.StatusPublished && article.PublishedAt == nil {
			t := time.Now()
			article.PublishedAt = &t
		}
	}
	if input.CategoryID != 0 {
		cid := input.CategoryID
		article.CategoryID = &cid
	}
	article.IsFeatured = input.IsFeatured
	if input.ContentType != "" {
		article.ContentType = models.ContentType(input.ContentType)
	}

	if err := db.DB.Save(&article).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Failed to update article"})
	}

	if len(input.Tags) > 0 {
		var tags []models.Tag
		db.DB.Where("slug IN ?", input.Tags).Find(&tags)
		db.DB.Model(&article).Association("Tags").Replace(tags)
	}

	db.DB.Preload("Author").Preload("Category").Preload("Tags").First(&article, "id = ?", article.ID)
	return c.JSON(article)
}

// ── Delete Article ────────────────────────────────────────────────────────

func DeleteArticle(c *fiber.Ctx) error {
	id := c.Params("id")
	var article models.Article
	if err := db.DB.First(&article, "id = ?", id).Error; err != nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "Article not found"})
	}
	db.DB.Delete(&article)
	return c.JSON(fiber.Map{"message": "Article deleted"})
}

// ── Helpers ───────────────────────────────────────────────────────────────

var nonAlphanumeric = regexp.MustCompile(`[^a-z0-9]+`)

func slugify(s string) string {
	s = strings.ToLower(s)
	s = nonAlphanumeric.ReplaceAllString(s, "-")
	s = strings.Trim(s, "-")
	return s
}
