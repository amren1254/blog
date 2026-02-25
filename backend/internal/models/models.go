package models

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type Role string

const (
	RoleReader Role = "reader"
	RoleAuthor Role = "author"
	RoleEditor Role = "editor"
	RoleAdmin  Role = "admin"
)

type User struct {
	ID            uuid.UUID      `gorm:"type:text;primaryKey" json:"id"`
	Username      string         `gorm:"uniqueIndex;not null" json:"username"`
	Email         string         `gorm:"uniqueIndex;not null" json:"email"`
	PasswordHash  string         `gorm:"not null" json:"-"`
	Role          Role           `gorm:"default:reader" json:"role"`
	FullName      string         `json:"full_name"`
	Bio           string         `json:"bio"`
	AvatarURL     string         `json:"avatar_url"`
	OAuthProvider string         `json:"oauth_provider,omitempty"` // google, twitter, ""
	OAuthID       string         `json:"oauth_id,omitempty"`
	IsActive      bool           `gorm:"default:true" json:"is_active"`
	CreatedAt     time.Time      `json:"created_at"`
	UpdatedAt     time.Time      `json:"updated_at"`
	DeletedAt     gorm.DeletedAt `gorm:"index" json:"-"`
}

func (u *User) BeforeCreate(tx *gorm.DB) error {
	if u.ID == uuid.Nil {
		u.ID = uuid.New()
	}
	return nil
}

type Category struct {
	ID          uint      `gorm:"primaryKey;autoIncrement" json:"id"`
	Name        string    `gorm:"uniqueIndex;not null" json:"name"`
	Slug        string    `gorm:"uniqueIndex;not null" json:"slug"`
	Description string    `json:"description"`
	Color       string    `gorm:"default:#C8002D" json:"color"`
	CreatedAt   time.Time `json:"created_at"`
	Articles    []Article `gorm:"foreignKey:CategoryID" json:"articles,omitempty"`
}

type Tag struct {
	ID       uint      `gorm:"primaryKey;autoIncrement" json:"id"`
	Name     string    `gorm:"uniqueIndex;not null" json:"name"`
	Slug     string    `gorm:"uniqueIndex;not null" json:"slug"`
	Articles []Article `gorm:"many2many:article_tags;" json:"articles,omitempty"`
}

type ArticleStatus string

const (
	StatusDraft     ArticleStatus = "draft"
	StatusPublished ArticleStatus = "published"
	StatusArchived  ArticleStatus = "archived"
)

type ContentType string

const (
	ContentTypeBlog ContentType = "blog"
)

type Article struct {
	ID          uuid.UUID      `gorm:"type:text;primaryKey" json:"id"`
	Title       string         `gorm:"not null" json:"title"`
	Slug        string         `gorm:"uniqueIndex;not null" json:"slug"`
	Excerpt     string         `json:"excerpt"`
	Content     string         `gorm:"type:text;not null" json:"content"`
	CoverImage  string         `json:"cover_image"`
	Status      ArticleStatus  `gorm:"default:draft" json:"status"`
	Views       int64          `gorm:"default:0" json:"views"`
	IsFeatured  bool           `gorm:"default:false" json:"is_featured"`
	ContentType ContentType    `gorm:"default:blog" json:"content_type"`
	AuthorID    uuid.UUID      `gorm:"type:text;not null" json:"author_id"`
	Author      User           `gorm:"foreignKey:AuthorID" json:"author,omitempty"`
	CategoryID  *uint          `json:"category_id"`
	Category    Category       `gorm:"foreignKey:CategoryID" json:"category,omitempty"`
	Tags        []Tag          `gorm:"many2many:article_tags;" json:"tags,omitempty"`
	Comments    []Comment      `gorm:"foreignKey:ArticleID" json:"comments,omitempty"`
	PublishedAt *time.Time     `json:"published_at"`
	CreatedAt   time.Time      `json:"created_at"`
	UpdatedAt   time.Time      `json:"updated_at"`
	DeletedAt   gorm.DeletedAt `gorm:"index" json:"-"`
}

func (a *Article) BeforeCreate(tx *gorm.DB) error {
	if a.ID == uuid.Nil {
		a.ID = uuid.New()
	}
	return nil
}

type Comment struct {
	ID        uuid.UUID      `gorm:"type:text;primaryKey" json:"id"`
	Content   string         `gorm:"type:text;not null" json:"content"`
	ArticleID uuid.UUID      `gorm:"type:text;not null" json:"article_id"`
	UserID    uuid.UUID      `gorm:"type:text;not null" json:"user_id"`
	User      User           `gorm:"foreignKey:UserID" json:"user,omitempty"`
	ParentID  *uuid.UUID     `gorm:"type:text" json:"parent_id,omitempty"`
	IsActive  bool           `gorm:"default:true" json:"is_active"`
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`
}

func (c *Comment) BeforeCreate(tx *gorm.DB) error {
	if c.ID == uuid.Nil {
		c.ID = uuid.New()
	}
	return nil
}

type RefreshToken struct {
	ID        uuid.UUID `gorm:"type:text;primaryKey" json:"id"`
	Token     string    `gorm:"uniqueIndex;not null" json:"-"`
	UserID    uuid.UUID `gorm:"type:text;not null" json:"user_id"`
	ExpiresAt time.Time `json:"expires_at"`
	CreatedAt time.Time `json:"created_at"`
}

func (r *RefreshToken) BeforeCreate(tx *gorm.DB) error {
	if r.ID == uuid.Nil {
		r.ID = uuid.New()
	}
	return nil
}
