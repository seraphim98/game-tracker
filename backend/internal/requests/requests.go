// Package requests holds what the API's handlers share for reading requests and refusing them.
package requests

import (
	"errors"
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
)

func ID(c *gin.Context) (pgtype.UUID, bool) {
	var id pgtype.UUID
	if err := id.Scan(c.Param("id")); err != nil {
		Reject(c, http.StatusNotFound, "not found", err)
		return pgtype.UUID{}, false
	}
	return id, true
}

func ReadJSON(c *gin.Context, body any) bool {
	err := c.ShouldBindJSON(body)
	if err == nil {
		return true
	}
	if _, tooLarge := errors.AsType[*http.MaxBytesError](err); tooLarge {
		Reject(c, http.StatusRequestEntityTooLarge, "request is too large", err)
	} else {
		Reject(c, http.StatusBadRequest, "request isn't valid JSON, or a field has the wrong format", err)
	}
	return false
}

func RejectInvalid(c *gin.Context, err error) {
	Reject(c, http.StatusBadRequest, err.Error(), err)
}

func RejectFailedQuery(c *gin.Context, err error) {
	if errors.Is(err, pgx.ErrNoRows) {
		Reject(c, http.StatusNotFound, "not found", err)
		return
	}
	Reject(c, http.StatusInternalServerError, "something went wrong", err)
}

func Reject(c *gin.Context, status int, message string, reason error) {
	_ = c.Error(reason)
	c.AbortWithStatusJSON(status, gin.H{"error": message})
}
