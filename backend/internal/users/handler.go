package users

import (
	"net/http"

	"github.com/gin-gonic/gin"

	"game-tracker/backend/internal/auth"
	"game-tracker/backend/internal/database/queries"
	"game-tracker/backend/internal/requests"
)

type Handler struct {
	queries *queries.Queries
}

func NewHandler(database *queries.Queries) *Handler {
	return &Handler{queries: database}
}

func (h *Handler) GetProfile(c *gin.Context) {
	id, err := ID(c.Request.Context(), h.queries, auth.CurrentUser(c))
	if err != nil {
		requests.RejectFailedQuery(c, err)
		return
	}

	picture, err := h.queries.GetPicture(c.Request.Context(), id)
	if err != nil {
		requests.RejectFailedQuery(c, err)
		return
	}

	c.JSON(http.StatusOK, Profile{Picture: picture})
}

func (h *Handler) UpdateProfile(c *gin.Context) {
	var body Profile
	if !requests.ReadJSON(c, &body) {
		return
	}

	if err := body.validate(); err != nil {
		requests.RejectInvalid(c, err)
		return
	}

	id, err := ID(c.Request.Context(), h.queries, auth.CurrentUser(c))
	if err != nil {
		requests.RejectFailedQuery(c, err)
		return
	}

	picture, err := h.queries.SetPicture(c.Request.Context(), queries.SetPictureParams{ID: id, Picture: body.Picture})
	if err != nil {
		requests.RejectFailedQuery(c, err)
		return
	}

	c.JSON(http.StatusOK, Profile{Picture: picture})
}
