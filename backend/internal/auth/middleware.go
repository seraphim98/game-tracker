package auth

import (
	"fmt"
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5/request"

	"game-tracker/backend/internal/logging"
)

const userKey = "auth.user"

func RequireUser(v *Verifier) gin.HandlerFunc {
	return func(c *gin.Context) {
		token, err := request.BearerExtractor{}.ExtractToken(c.Request)
		if err != nil {
			_ = c.Error(err)
			rejectRequest(c, "Bearer", "login required")
			return
		}

		user, err := v.Verify(c.Request.Context(), token)
		if err != nil {
			_ = c.Error(fmt.Errorf("access token rejected: %w", err))
			rejectRequest(c, `Bearer error="invalid_token"`, "invalid or expired token")
			return
		}

		c.Set(userKey, user)
		logging.SetUser(c, user.Subject)
		c.Next()
	}
}

func CurrentUser(c *gin.Context) User {
	return c.MustGet(userKey).(User)
}

func rejectRequest(c *gin.Context, challenge, message string) {
	c.Header("WWW-Authenticate", challenge)
	c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": message})
}
