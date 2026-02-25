package auth

import (
	"os"

	"github.com/markbates/goth"
	"github.com/markbates/goth/providers/google"
	"github.com/markbates/goth/providers/twitter"
)

// SetupOAuth configures Google and Twitter OAuth2 providers via Goth
func SetupOAuth() {
	googleClientID := os.Getenv("GOOGLE_CLIENT_ID")
	googleClientSecret := os.Getenv("GOOGLE_CLIENT_SECRET")
	googleCallbackURL := os.Getenv("GOOGLE_CALLBACK_URL")

	twitterClientID := os.Getenv("TWITTER_CLIENT_ID")
	twitterClientSecret := os.Getenv("TWITTER_CLIENT_SECRET")
	twitterCallbackURL := os.Getenv("TWITTER_CALLBACK_URL")

	providers := []goth.Provider{}

	if googleClientID != "" && googleClientSecret != "" {
		providers = append(providers,
			google.New(googleClientID, googleClientSecret, googleCallbackURL, "email", "profile"),
		)
	}

	if twitterClientID != "" && twitterClientSecret != "" {
		providers = append(providers,
			twitter.NewAuthenticate(twitterClientID, twitterClientSecret, twitterCallbackURL),
		)
	}

	goth.UseProviders(providers...)
}
