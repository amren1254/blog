package db

import (
	"fmt"
	"log"
	"os"

	"charger/backend/internal/models"

	"gorm.io/driver/postgres"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

var DB *gorm.DB

func Connect() {
	var err error

	cfg := &gorm.Config{
		Logger: logger.Default.LogMode(logger.Info),
	}

	dsn := os.Getenv("DATABASE_URL")
	if dsn == "" {
		fmt.Println("🗄️  DATABASE_URL not set, using default local PostgreSQL connection")
		dsn = "postgres://charger_user:charger_pass@localhost:5432/charger?sslmode=disable"
	}

	DB, err = gorm.Open(postgres.Open(dsn), cfg)

	if err != nil {
		log.Fatalf("Failed to connect to database: %v", err)
	}

	// Auto-migrate all models
	if err := DB.AutoMigrate(
		&models.User{},
		&models.Category{},
		&models.Tag{},
		&models.Article{},
		&models.Comment{},
		&models.RefreshToken{},
	); err != nil {
		log.Fatalf("AutoMigrate failed: %v", err)
	}

	log.Println("✅ Database connected and migrated")
}
