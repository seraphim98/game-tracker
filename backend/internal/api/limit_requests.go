package api

import (
	"errors"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/ulule/limiter/v3"
	limitgin "github.com/ulule/limiter/v3/drivers/middleware/gin"
	"github.com/ulule/limiter/v3/drivers/store/memory"

	"game-tracker/backend/internal/auth"
	"game-tracker/backend/internal/requests"
)

func limitEachUser(requestsPerMinute int64) gin.HandlerFunc {
	limit := limiter.New(memory.NewStore(), limiter.Rate{Period: time.Minute, Limit: requestsPerMinute})
	return limitgin.NewMiddleware(limit,
		limitgin.WithKeyGetter(func(c *gin.Context) string {
			user := auth.CurrentUser(c)
			return user.Issuer + " " + user.Subject
		}),
		limitgin.WithLimitReachedHandler(func(c *gin.Context) {
			requests.Reject(c, http.StatusTooManyRequests, "too many requests, try again in a minute", errors.New("user reached the request limit"))
		}),
	)
}
