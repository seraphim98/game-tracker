package requests

import (
	"errors"
	"strings"
	"unicode"
	"unicode/utf8"

	"github.com/gin-gonic/gin"
)

const longestSearch = 200

func SearchText(c *gin.Context) (string, bool) {
	text := strings.TrimSpace(c.Query("search"))
	if strings.ContainsFunc(text, unicode.IsControl) || utf8.RuneCountInString(text) > longestSearch {
		RejectInvalid(c, errors.New("search is too long, or contains characters that aren't allowed"))
		return "", false
	}

	return text, true
}
