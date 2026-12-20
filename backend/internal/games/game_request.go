package games

import (
	"errors"
	"fmt"
	"strings"
	"unicode"
	"unicode/utf8"

	"github.com/jackc/pgx/v5/pgtype"
)

const maxTextLength = 200

type gameRequest struct {
	Name      string `json:"name"`
	Series    string `json:"series"`
	Publisher string `json:"publisher"`
}

func (r *gameRequest) trim() {
	r.Name = strings.TrimSpace(r.Name)
	r.Series = strings.TrimSpace(r.Series)
	r.Publisher = strings.TrimSpace(r.Publisher)
}

func (r *gameRequest) validate() error {
	if r.Name == "" {
		return errors.New("name is required")
	}
	return errors.Join(
		validateText("name", r.Name),
		validateText("series", r.Series),
		validateText("publisher", r.Publisher),
	)
}

func validateText(field, value string) error {
	if utf8.RuneCountInString(value) > maxTextLength {
		return fmt.Errorf("%s is longer than %d characters", field, maxTextLength)
	}
	if hasControlCharacter(value) {
		return fmt.Errorf("%s contains characters that aren't allowed", field)
	}
	return nil
}

func hasControlCharacter(value string) bool {
	return strings.ContainsFunc(value, unicode.IsControl)
}

func optional(value string) pgtype.Text {
	return pgtype.Text{String: value, Valid: value != ""}
}
