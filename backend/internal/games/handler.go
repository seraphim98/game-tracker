package games

import (
	"errors"
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"

	"game-tracker/backend/internal/database"
	"game-tracker/backend/internal/database/queries"
	"game-tracker/backend/internal/requests"
)

type Handler struct {
	queries *queries.Queries
}

func NewHandler(database *queries.Queries) *Handler {
	return &Handler{queries: database}
}

func (h *Handler) Search(c *gin.Context) {
	search := c.Query("search")
	if hasControlCharacter(search) {
		requests.RejectInvalid(c, errors.New("search contains characters that aren't allowed"))
		return
	}
	rows, err := h.queries.SearchGames(c.Request.Context(), search)
	if err != nil {
		requests.RejectFailedQuery(c, err)
		return
	}
	games := make([]Game, 0, len(rows))
	for _, row := range rows {
		games = append(games, NewGame(row))
	}
	c.JSON(http.StatusOK, gin.H{"games": games})
}

func (h *Handler) Get(c *gin.Context) {
	id, ok := requests.ID(c)
	if !ok {
		return
	}
	row, err := h.queries.GetGame(c.Request.Context(), id)
	if err != nil {
		requests.RejectFailedQuery(c, err)
		return
	}
	c.JSON(http.StatusOK, NewGame(row))
}

func (h *Handler) Create(c *gin.Context) {
	body, ok := readGame(c)
	if !ok {
		return
	}
	row, err := h.queries.CreateGame(c.Request.Context(), queries.CreateGameParams{
		Name:      body.Name,
		Series:    optional(body.Series),
		Publisher: optional(body.Publisher),
	})
	if err != nil {
		requests.RejectFailedQuery(c, err)
		return
	}
	c.JSON(http.StatusCreated, NewGame(row))
}

func (h *Handler) Update(c *gin.Context) {
	id, ok := requests.ID(c)
	if !ok {
		return
	}
	body, ok := readGame(c)
	if !ok {
		return
	}
	row, err := h.queries.UpdateGame(c.Request.Context(), queries.UpdateGameParams{
		ID:        id,
		Name:      body.Name,
		Series:    optional(body.Series),
		Publisher: optional(body.Publisher),
	})
	if err != nil {
		requests.RejectFailedQuery(c, err)
		return
	}
	c.JSON(http.StatusOK, NewGame(row))
}

func (h *Handler) Delete(c *gin.Context) {
	id, ok := requests.ID(c)
	if !ok {
		return
	}
	deleted, err := h.queries.DeleteGame(c.Request.Context(), id)
	if database.IsForeignKeyViolation(err) {
		requests.Reject(c, http.StatusConflict, "someone has played this game", err)
		return
	}
	if err == nil && deleted == 0 {
		err = pgx.ErrNoRows
	}
	if err != nil {
		requests.RejectFailedQuery(c, err)
		return
	}
	c.Status(http.StatusNoContent)
}

func readGame(c *gin.Context) (gameRequest, bool) {
	var body gameRequest
	if !requests.ReadJSON(c, &body) {
		return gameRequest{}, false
	}
	body.trim()
	if err := body.validate(); err != nil {
		requests.RejectInvalid(c, err)
		return gameRequest{}, false
	}
	return body, true
}
