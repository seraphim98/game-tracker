package users

import (
	"errors"
	"regexp"

	"github.com/jackc/pgx/v5/pgtype"
)

var pictureName = regexp.MustCompile(`^[a-z]{1,30}$`)

type Profile struct {
	Picture pgtype.Text `json:"picture"`
}

func (p Profile) validate() error {
	if p.Picture.Valid && !pictureName.MatchString(p.Picture.String) {
		return errors.New("picture must be the name of a built-in picture")
	}

	return nil
}
