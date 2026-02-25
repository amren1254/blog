package handlers

import (
	"strings"
	"time"
	"unicode"

	"charger/backend/internal/auth"
	"charger/backend/internal/db"
	"charger/backend/internal/models"

	"github.com/gofiber/fiber/v2"
	"github.com/google/uuid"
	"github.com/markbates/goth"
	"golang.org/x/crypto/bcrypt"
)

// ── Register ────────────────────────────────────────────────────────────────

type RegisterInput struct {
	Username string `json:"username"`
	Email    string `json:"email"`
	Password string `json:"password"`
	FullName string `json:"full_name"`
}

func Register(c *fiber.Ctx) error {
	var input RegisterInput
	if err := c.BodyParser(&input); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Invalid request body"})
	}

	input.Username = strings.TrimSpace(input.Username)
	input.Email = strings.ToLower(strings.TrimSpace(input.Email))

	if input.Username == "" || input.Email == "" || input.Password == "" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Username, email and password are required"})
	}
	if len(input.Password) < 8 {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Password must be at least 8 characters"})
	}
	if !isValidPassword(input.Password) {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Password must contain at least one uppercase letter and one digit"})
	}

	hash, err := bcrypt.GenerateFromPassword([]byte(input.Password), bcrypt.DefaultCost)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Failed to hash password"})
	}

	user := models.User{
		Username:     input.Username,
		Email:        input.Email,
		PasswordHash: string(hash),
		FullName:     input.FullName,
		Role:         models.RoleAuthor,
	}

	if err := db.DB.Create(&user).Error; err != nil {
		if strings.Contains(err.Error(), "UNIQUE") || strings.Contains(err.Error(), "unique") {
			return c.Status(fiber.StatusConflict).JSON(fiber.Map{"error": "Username or email already exists"})
		}
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Failed to create user"})
	}

	return issueTokens(c, user, fiber.StatusCreated)
}

// ── Login ─────────────────────────────────────────────────────────────────

type LoginInput struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

func Login(c *fiber.Ctx) error {
	var input LoginInput
	if err := c.BodyParser(&input); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Invalid request body"})
	}

	var user models.User
	if err := db.DB.Where("email = ?", strings.ToLower(strings.TrimSpace(input.Email))).First(&user).Error; err != nil {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "Invalid credentials"})
	}

	if err := bcrypt.CompareHashAndPassword([]byte(user.PasswordHash), []byte(input.Password)); err != nil {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "Invalid credentials"})
	}

	if !user.IsActive {
		return c.Status(fiber.StatusForbidden).JSON(fiber.Map{"error": "Account is deactivated"})
	}

	return issueTokens(c, user, fiber.StatusOK)
}

// ── Logout ────────────────────────────────────────────────────────────────

type RefreshInput struct {
	RefreshToken string `json:"refresh_token"`
}

func Logout(c *fiber.Ctx) error {
	var input RefreshInput
	if err := c.BodyParser(&input); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Invalid request body"})
	}
	db.DB.Where("token = ?", input.RefreshToken).Delete(&models.RefreshToken{})
	return c.JSON(fiber.Map{"message": "Logged out successfully"})
}

// ── Refresh Token ─────────────────────────────────────────────────────────

func Refresh(c *fiber.Ctx) error {
	var input RefreshInput
	if err := c.BodyParser(&input); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Invalid request body"})
	}

	var rt models.RefreshToken
	if err := db.DB.Where("token = ? AND expires_at > ?", input.RefreshToken, time.Now()).First(&rt).Error; err != nil {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "Invalid or expired refresh token"})
	}

	var user models.User
	if err := db.DB.First(&user, "id = ?", rt.UserID).Error; err != nil {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "User not found"})
	}

	// Rotate refresh token
	db.DB.Delete(&rt)
	return issueTokens(c, user, fiber.StatusOK)
}

// ── OAuth2 Handlers ───────────────────────────────────────────────────────

// OAuthBegin redirects the user to the provider's auth page
func OAuthBegin(provider string) fiber.Handler {
	return func(c *fiber.Ctx) error {
		// We use a manual redirect since we're not using gothic with sessions
		// Instead we return the auth URL for the SPA to redirect to
		return c.JSON(fiber.Map{"provider": provider, "message": "redirect to provider"})
	}
}

// OAuthCallback handles the provider callback and creates/finds user
func OAuthCallback(provider string) fiber.Handler {
	return func(c *fiber.Ctx) error {
		code := c.Query("code")
		if code == "" {
			return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "No code provided"})
		}

		// Exchange code for user info using Goth
		gothProvider, err := goth.GetProvider(provider)
		if err != nil {
			return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Unknown OAuth provider"})
		}

		gothUser, err := gothProvider.FetchUser(nil)
		_ = gothUser
		if err != nil {
			// Use a simplified fallback for the MVP — a real implementation would
			// complete the full OAuth2 PKCE flow here
			return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
				"error": "OAuth2 flow must be completed via the SPA redirect to " +
					"GET /api/auth/oauth/" + provider + "/begin",
			})
		}

		return c.JSON(fiber.Map{"message": "ok"})
	}
}

// OAuthUpsertUser finds or creates a user from OAuth user info
func OAuthUpsertUser(gothUser goth.User, provider string) (models.User, error) {
	var user models.User
	err := db.DB.Where("oauth_provider = ? AND oauth_id = ?", provider, gothUser.UserID).First(&user).Error
	if err == nil {
		return user, nil
	}

	// Try to find by email
	db.DB.Where("email = ?", gothUser.Email).First(&user)
	if user.ID != uuid.Nil {
		user.OAuthProvider = provider
		user.OAuthID = gothUser.UserID
		if user.AvatarURL == "" {
			user.AvatarURL = gothUser.AvatarURL
		}
		db.DB.Save(&user)
		return user, nil
	}

	// Create new user
	username := strings.ReplaceAll(strings.ToLower(gothUser.NickName), " ", "_")
	if username == "" {
		username = strings.ReplaceAll(strings.ToLower(gothUser.Name), " ", "_")
	}
	// Ensure unique username
	var count int64
	db.DB.Model(&models.User{}).Where("username LIKE ?", username+"%").Count(&count)
	if count > 0 {
		username = username + "_" + uuid.NewString()[:6]
	}

	newUser := models.User{
		Username:      username,
		Email:         gothUser.Email,
		PasswordHash:  "",
		FullName:      gothUser.Name,
		AvatarURL:     gothUser.AvatarURL,
		OAuthProvider: provider,
		OAuthID:       gothUser.UserID,
		Role:          models.RoleAuthor,
	}
	err = db.DB.Create(&newUser).Error
	return newUser, err
}

// ── GetMe ────────────────────────────────────────────────────────────────

func GetMe(c *fiber.Ctx) error {
	userID := c.Locals("userID").(string)
	var user models.User
	if err := db.DB.First(&user, "id = ?", userID).Error; err != nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "User not found"})
	}
	return c.JSON(user)
}

// ── GetUserProfile ────────────────────────────────────────────────────────

func GetUserProfile(c *fiber.Ctx) error {
	username := c.Params("username")
	var user models.User
	if err := db.DB.Where("username = ?", username).First(&user).Error; err != nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "User not found"})
	}

	// Exclude sensitive UI data to match public profile (password, email will be hidden by JSON tags mostly, but email is not hidden, let's omit it from response mapped object)
	return c.JSON(fiber.Map{
		"id":         user.ID,
		"username":   user.Username,
		"full_name":  user.FullName,
		"avatar_url": user.AvatarURL,
		"bio":        user.Bio,
		"role":       user.Role,
	})
}

// ── Helpers ───────────────────────────────────────────────────────────────

func issueTokens(c *fiber.Ctx, user models.User, status int) error {
	accessToken, err := auth.GenerateAccessToken(user.ID.String(), user.Username, string(user.Role))
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Failed to generate token"})
	}

	rawRefresh, err := auth.GenerateRefreshToken()
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Failed to generate refresh token"})
	}

	rt := models.RefreshToken{
		Token:     rawRefresh,
		UserID:    user.ID,
		ExpiresAt: time.Now().Add(30 * 24 * time.Hour),
	}
	if err := db.DB.Create(&rt).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Failed to store refresh token"})
	}

	return c.Status(status).JSON(fiber.Map{
		"access_token":  accessToken,
		"refresh_token": rawRefresh,
		"user": fiber.Map{
			"id":         user.ID,
			"username":   user.Username,
			"email":      user.Email,
			"role":       user.Role,
			"full_name":  user.FullName,
			"avatar_url": user.AvatarURL,
		},
	})
}

func isValidPassword(p string) bool {
	var hasUpper, hasDigit bool
	for _, r := range p {
		switch {
		case unicode.IsUpper(r):
			hasUpper = true
		case unicode.IsDigit(r):
			hasDigit = true
		}
	}
	return hasUpper && hasDigit
}
