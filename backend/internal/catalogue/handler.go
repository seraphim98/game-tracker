package catalogue

import (
	"errors"
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"

	"game-tracker/backend/internal/database/queries"
	"game-tracker/backend/internal/games"
	"game-tracker/backend/internal/igdb"
	"game-tracker/backend/internal/requests"
)

type Handler struct {
	queries *queries.Queries
	igdb    *igdb.Client
}

func NewHandler(database *queries.Queries, igdbClient *igdb.Client) *Handler {
	return &Handler{queries: database, igdb: igdbClient}
}

func (h *Handler) Search(c *gin.Context) {
	text, ok := requests.SearchText(c)
	if !ok {
		return
	}

	if text == "" {
		requests.RejectInvalid(c, errors.New("search is required"))
		return
	}

	found, err := h.igdb.Search(c.Request.Context(), text)
	if err != nil {
		rejectFailedLookup(c, err)
		return
	}

	c.JSON(http.StatusOK, gin.H{"games": found})
}

func (h *Handler) Add(c *gin.Context) {
	igdbID, err := strconv.ParseInt(c.Param("igdbId"), 10, 64)
	if err != nil || igdbID <= 0 {
		requests.Reject(c, http.StatusNotFound, "not found", errors.New("igdbId isn't a positive number"))
		return
	}

	existing, err := h.queries.FindGameByIGDBID(c.Request.Context(), igdbID)
	if err == nil {
		c.JSON(http.StatusOK, games.NewGame(existing))
		return
	}

	if !errors.Is(err, pgx.ErrNoRows) {
		requests.RejectFailedQuery(c, err)
		return
	}

	found, err := h.igdb.Game(c.Request.Context(), igdbID)
	if err != nil {
		rejectFailedLookup(c, err)
		return
	}

	added, err := h.queries.AddIGDBGame(c.Request.Context(), queries.AddIGDBGameParams{
		IgdbID:      found.ID,
		Name:        found.Name,
		Series:      optionalText(found.Series),
		Publisher:   optionalText(found.Publisher),
		ReleaseYear: pgtype.Int4{Int32: int32(found.ReleaseYear), Valid: found.ReleaseYear != 0},
		CoverUrl:    optionalText(found.CoverURL),
		Genres:      found.Genres,
		Platforms:   found.Platforms,
	})

	if err != nil {
		requests.RejectFailedQuery(c, err)
		return
	}

	c.JSON(http.StatusCreated, games.NewGame(added))
}

func optionalText(value string) pgtype.Text {
	return pgtype.Text{String: value, Valid: value != ""}
}

func rejectFailedLookup(c *gin.Context, err error) {
	switch {
	case errors.Is(err, igdb.ErrNotFound):
		requests.Reject(c, http.StatusNotFound, "not found", err)
	case errors.Is(err, igdb.ErrBusy):
		c.Header("Retry-After", "2")
		requests.Reject(c, http.StatusServiceUnavailable, "game search is busy, try again shortly", err)
	default:
		requests.Reject(c, http.StatusBadGateway, "game search isn't available", err)
	}
}
