package playthroughs

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"

	"game-tracker/backend/internal/auth"
	"game-tracker/backend/internal/database"
	"game-tracker/backend/internal/database/queries"
	"game-tracker/backend/internal/requests"
	"game-tracker/backend/internal/users"
)

type Handler struct {
	queries *queries.Queries
}

func NewHandler(database *queries.Queries) *Handler {
	return &Handler{queries: database}
}

func (h *Handler) List(c *gin.Context) {
	owner, ok := h.currentOwner(c)
	if !ok {
		return
	}
	rows, err := h.queries.ListPlaythroughs(c.Request.Context(), owner)
	if err != nil {
		requests.RejectFailedQuery(c, err)
		return
	}
	playthroughs := make([]Playthrough, 0, len(rows))
	for _, row := range rows {
		playthroughs = append(playthroughs, newPlaythrough(row.Playthrough, row.Game))
	}
	c.JSON(http.StatusOK, gin.H{"playthroughs": playthroughs})
}

func (h *Handler) Get(c *gin.Context) {
	id, ok := requests.ID(c)
	if !ok {
		return
	}
	owner, ok := h.currentOwner(c)
	if !ok {
		return
	}
	h.reply(c, http.StatusOK, id, owner)
}

func (h *Handler) Create(c *gin.Context) {
	body, ok := readPlaythrough(c)
	if !ok {
		return
	}
	owner, ok := h.currentOwner(c)
	if !ok {
		return
	}
	id, err := h.queries.CreatePlaythrough(c.Request.Context(), queries.CreatePlaythroughParams{
		UserID:      owner,
		GameID:      body.GameID,
		StartedOn:   body.StartedOn,
		CompletedOn: body.CompletedOn,
		PlayedYear:  body.PlayedYear,
		Platform:    body.Platform,
		Hours:       body.Hours,
	})
	if err != nil {
		rejectFailedSave(c, err)
		return
	}
	h.reply(c, http.StatusCreated, id, owner)
}

func (h *Handler) Update(c *gin.Context) {
	id, ok := requests.ID(c)
	if !ok {
		return
	}
	body, ok := readPlaythrough(c)
	if !ok {
		return
	}
	owner, ok := h.currentOwner(c)
	if !ok {
		return
	}
	_, err := h.queries.UpdatePlaythrough(c.Request.Context(), queries.UpdatePlaythroughParams{
		ID:          id,
		UserID:      owner,
		GameID:      body.GameID,
		StartedOn:   body.StartedOn,
		CompletedOn: body.CompletedOn,
		PlayedYear:  body.PlayedYear,
		Platform:    body.Platform,
		Hours:       body.Hours,
	})
	if err != nil {
		rejectFailedSave(c, err)
		return
	}
	h.reply(c, http.StatusOK, id, owner)
}

func (h *Handler) Delete(c *gin.Context) {
	id, ok := requests.ID(c)
	if !ok {
		return
	}
	owner, ok := h.currentOwner(c)
	if !ok {
		return
	}
	deleted, err := h.queries.DeletePlaythrough(c.Request.Context(), queries.DeletePlaythroughParams{ID: id, UserID: owner})
	if err == nil && deleted == 0 {
		err = pgx.ErrNoRows
	}
	if err != nil {
		requests.RejectFailedQuery(c, err)
		return
	}
	c.Status(http.StatusNoContent)
}

func (h *Handler) currentOwner(c *gin.Context) (pgtype.UUID, bool) {
	owner, err := users.ID(c.Request.Context(), h.queries, auth.CurrentUser(c))
	if err != nil {
		requests.RejectFailedQuery(c, err)
		return pgtype.UUID{}, false
	}
	return owner, true
}

func (h *Handler) reply(c *gin.Context, status int, id, owner pgtype.UUID) {
	row, err := h.queries.GetPlaythrough(c.Request.Context(), queries.GetPlaythroughParams{ID: id, UserID: owner})
	if err != nil {
		requests.RejectFailedQuery(c, err)
		return
	}
	c.JSON(status, newPlaythrough(row.Playthrough, row.Game))
}

func readPlaythrough(c *gin.Context) (playthroughRequest, bool) {
	var body playthroughRequest
	if !requests.ReadJSON(c, &body) {
		return playthroughRequest{}, false
	}
	if err := body.validate(); err != nil {
		requests.RejectInvalid(c, err)
		return playthroughRequest{}, false
	}
	return body, true
}

func rejectFailedSave(c *gin.Context, err error) {
	if database.IsForeignKeyViolation(err) {
		requests.Reject(c, http.StatusBadRequest, "gameId doesn't match a game", err)
		return
	}
	requests.RejectFailedQuery(c, err)
}
