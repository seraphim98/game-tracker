package api

import (
	"log/slog"
	"net/http"

	"github.com/gin-gonic/gin"

	"game-tracker/backend/internal/auth"
	"game-tracker/backend/internal/catalogue"
	"game-tracker/backend/internal/database/queries"
	"game-tracker/backend/internal/games"
	"game-tracker/backend/internal/igdb"
	"game-tracker/backend/internal/logging"
	"game-tracker/backend/internal/playthroughs"
	"game-tracker/backend/internal/users"
)

func NewRouter(logger *slog.Logger, verifier *auth.Verifier, database *queries.Queries, igdbClient *igdb.Client) *gin.Engine {
	router := gin.New()
	router.Use(logging.Requests(logger), logging.Panics(), limitBody)

	public := router.Group("/api")
	public.GET("/health", health)

	private := router.Group("/api", auth.RequireUser(verifier), limitEachUser(300))
	private.GET("/me", me)

	canRead := auth.RequireScope("games:read")
	canWrite := auth.RequireScope("games:write")
	isAdmin := auth.RequireRole("game-admin")

	usersHandler := users.NewHandler(database)
	private.GET("/profile", canRead, usersHandler.GetProfile)
	private.PUT("/profile", canWrite, usersHandler.UpdateProfile)

	gamesHandler := games.NewHandler(database)
	private.GET("/games", canRead, gamesHandler.Search)
	private.GET("/games/:id", canRead, gamesHandler.Get)
	private.POST("/games", canWrite, isAdmin, gamesHandler.Create)
	private.PUT("/games/:id", canWrite, isAdmin, gamesHandler.Update)
	private.DELETE("/games/:id", canWrite, isAdmin, gamesHandler.Delete)

	catalogueHandler := catalogue.NewHandler(database, igdbClient)
	catalogueLimit := limitEachUser(30)
	private.GET("/catalogue", canRead, catalogueLimit, catalogueHandler.Search)
	private.POST("/catalogue/:igdbId", canWrite, catalogueLimit, catalogueHandler.Add)

	playthroughsHandler := playthroughs.NewHandler(database)
	private.GET("/playthroughs", canRead, playthroughsHandler.List)
	private.GET("/playthroughs/:id", canRead, playthroughsHandler.Get)
	private.POST("/playthroughs", canWrite, playthroughsHandler.Create)
	private.PUT("/playthroughs/:id", canWrite, playthroughsHandler.Update)
	private.DELETE("/playthroughs/:id", canWrite, playthroughsHandler.Delete)

	return router
}

func health(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{"status": "ok"})
}

func me(c *gin.Context) {
	user := auth.CurrentUser(c)
	c.JSON(http.StatusOK, gin.H{"subject": user.Subject, "scopes": user.Scopes})
}
