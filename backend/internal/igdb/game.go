package igdb

type Game struct {
	ID          int64    `json:"igdbId"`
	Name        string   `json:"name"`
	Series      string   `json:"series"`
	Publisher   string   `json:"publisher"`
	ReleaseYear int      `json:"releaseYear"`
	CoverURL    string   `json:"coverUrl"`
	Genres      []string `json:"genres"`
	Platforms   []string `json:"platforms"`
}
