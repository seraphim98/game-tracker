package igdb

import (
	"net/url"
	"time"
)

type gameReply struct {
	ID               int64   `json:"id"`
	Name             string  `json:"name"`
	FirstReleaseDate int64   `json:"first_release_date"`
	Franchises       []named `json:"franchises"`
	Collections      []named `json:"collections"`
	Genres           []named `json:"genres"`
	Cover            struct {
		ImageID string `json:"image_id"`
	} `json:"cover"`
	InvolvedCompanies []struct {
		Publisher bool  `json:"publisher"`
		Company   named `json:"company"`
	} `json:"involved_companies"`
}

type named struct {
	Name string `json:"name"`
}

func (r gameReply) game() Game {
	return Game{
		ID:          r.ID,
		Name:        r.Name,
		Series:      r.series(),
		Publisher:   r.publisher(),
		ReleaseYear: r.releaseYear(),
		CoverURL:    r.coverURL(),
		Genres:      r.genres(),
	}
}

func (r gameReply) series() string {
	for _, series := range append(r.Franchises, r.Collections...) {
		return series.Name
	}

	return ""
}

func (r gameReply) publisher() string {
	for _, involved := range r.InvolvedCompanies {
		if involved.Publisher {
			return involved.Company.Name
		}
	}

	return ""
}

func (r gameReply) genres() []string {
	genres := make([]string, 0, len(r.Genres))
	for _, genre := range r.Genres {
		genres = append(genres, genre.Name)
	}

	return genres
}

func (r gameReply) releaseYear() int {
	if r.FirstReleaseDate == 0 {
		return 0
	}

	return time.Unix(r.FirstReleaseDate, 0).UTC().Year()
}

func (r gameReply) coverURL() string {
	if r.Cover.ImageID == "" {
		return ""
	}

	return "https://images.igdb.com/igdb/image/upload/t_cover_big/" + url.PathEscape(r.Cover.ImageID) + ".jpg"
}
