package auth

import (
	"fmt"
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5/request"

	"game-tracker/backend/internal/logging"
)

const userKey = "auth.user"

func RequireUser(verifier *Verifier) gin.HandlerFunc {
	return func(c *gin.Context) {
		token, err := request.BearerExtractor{}.ExtractToken(c.Request)
		if err != nil {
			_ = c.Error(err)
			rejectRequest(c, http.StatusUnauthorized, "Bearer", "login required")
			return
		}

		user, err := verifier.Verify(c.Request.Context(), token)
		if err != nil {
			_ = c.Error(fmt.Errorf("access token rejected: %w", err))
			rejectRequest(c, http.StatusUnauthorized, `Bearer error="invalid_token"`, "invalid or expired token")
			return
		}

		c.Set(userKey, user)
		logging.SetUser(c, user.Subject)
		c.Next()
	}
}

func RequireScope(scope string) gin.HandlerFunc {
	return func(c *gin.Context) {
		if !CurrentUser(c).HasScope(scope) {
			_ = c.Error(fmt.Errorf("token doesn't have the %s scope", scope))
			challenge := fmt.Sprintf(`Bearer error="insufficient_scope", scope=%q`, scope)
			rejectRequest(c, http.StatusForbidden, challenge, "not allowed")
			return
		}
		c.Next()
	}
}

func RequireRole(role string) gin.HandlerFunc {
	return func(c *gin.Context) {
		if !CurrentUser(c).HasRole(role) {
			_ = c.Error(fmt.Errorf("user doesn't have the %s role", role))
			rejectRequest(c, http.StatusForbidden, "Bearer", "not allowed")
			return
		}
		c.Next()
	}
}

func CurrentUser(c *gin.Context) User {
	return c.MustGet(userKey).(User)
}

func rejectRequest(c *gin.Context, status int, challenge, message string) {
	c.Header("WWW-Authenticate", challenge)
	c.AbortWithStatusJSON(status, gin.H{"error": message})
}
