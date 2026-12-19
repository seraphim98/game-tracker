package api

import (
	"log/slog"
	"net/http"

	"github.com/gin-gonic/gin"

	"game-tracker/backend/internal/auth"
	"game-tracker/backend/internal/logging"
)

func NewRouter(logger *slog.Logger, v *auth.Verifier) *gin.Engine {
	r := gin.New()
	r.Use(logging.Requests(logger), logging.Panics())

	public := r.Group("/api")
	public.GET("/health", health)

	private := r.Group("/api", auth.RequireUser(v))
	private.GET("/me", me)

	return r
}

func health(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{"status": "ok"})
}

func me(c *gin.Context) {
	user := auth.CurrentUser(c)
	c.JSON(http.StatusOK, gin.H{"subject": user.Subject, "scopes": user.Scopes})
}
