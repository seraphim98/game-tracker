package api

import (
	"net/http"

	"github.com/gin-gonic/gin"
)

const maxBodyBytes = 16 * 1024

func limitBody(c *gin.Context) {
	c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, maxBodyBytes)
}
