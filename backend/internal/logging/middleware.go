package logging

import (
	"fmt"
	"log/slog"
	"net/http"
	"runtime/debug"
	"strings"

	"github.com/gin-gonic/gin"
	sloggin "github.com/samber/slog-gin"
)

func Requests(logger *slog.Logger) gin.HandlerFunc {
	config := sloggin.DefaultConfig()
	config.WithCustomMessage = requestMessage
	return sloggin.NewWithConfig(logger, config)
}

func Panics() gin.HandlerFunc {
	return gin.CustomRecoveryWithWriter(nil, func(c *gin.Context, reason any) {
		_ = c.Error(fmt.Errorf("panic: %v", reason))
		sloggin.AddCustomAttributes(c, slog.String("stack", string(debug.Stack())))
		c.AbortWithStatusJSON(http.StatusInternalServerError, gin.H{"error": "something went wrong"})
	})
}

func SetUser(c *gin.Context, subject string) {
	sloggin.AddCustomAttributes(c, slog.String("user", subject))
}

func requestMessage(c *gin.Context) string {
	if len(c.Errors) == 0 {
		return "request handled"
	}
	return strings.Join(c.Errors.Errors(), "; ")
}
