package igdb

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"strconv"
	"strings"
	"time"

	"golang.org/x/oauth2"
	"golang.org/x/oauth2/clientcredentials"
	"golang.org/x/sync/semaphore"
	"golang.org/x/time/rate"
)

// MostGamesAtOnce is the most games IGDB returns for one request.
const MostGamesAtOnce = 500

const (
	requestsPerSecond = 4
	openRequests      = 4
	longestWait       = 3 * time.Second
	requestTimeout    = 5 * time.Second

	fields = "fields name, first_release_date, cover.image_id, franchises.name, collections.name, genres.name, platforms.name, " +
		"involved_companies.publisher, involved_companies.company.name;"
	withoutEditionsModsForksOrUpdates = "where version_parent = null & game_type != (5, 12, 14);"
)

var (
	ErrBusy     = errors.New("too many IGDB requests are waiting")
	ErrNotFound = errors.New("game not found in IGDB")
)

type Client struct {
	http     *http.Client
	clientID string
	apiURL   string
	pace     *rate.Limiter
	open     *semaphore.Weighted
}

func NewClient(cfg Config) *Client {
	login := clientcredentials.Config{
		ClientID:     cfg.ClientID,
		ClientSecret: cfg.ClientSecret,
		TokenURL:     cfg.TokenURL,
		AuthStyle:    oauth2.AuthStyleInParams,
	}

	loginContext := context.WithValue(context.Background(), oauth2.HTTPClient, &http.Client{Timeout: requestTimeout})
	client := login.Client(loginContext)
	client.Timeout = requestTimeout

	return &Client{
		http:     client,
		clientID: cfg.ClientID,
		apiURL:   cfg.APIURL,
		pace:     rate.NewLimiter(requestsPerSecond, 1),
		open:     semaphore.NewWeighted(openRequests),
	}
}

func (c *Client) Search(ctx context.Context, text string) ([]Game, error) {
	return c.games(ctx, fmt.Sprintf("search %s; %s %s limit 20;", quote(text), fields, withoutEditionsModsForksOrUpdates))
}

func (c *Client) Game(ctx context.Context, id int64) (Game, error) {
	found, err := c.games(ctx, fmt.Sprintf("%s where id = %d;", fields, id))
	if err != nil {
		return Game{}, err
	}

	if len(found) == 0 {
		return Game{}, ErrNotFound
	}

	return found[0], nil
}

func (c *Client) Games(ctx context.Context, ids []int64) ([]Game, error) {
	list := make([]string, 0, len(ids))
	for _, id := range ids {
		list = append(list, strconv.FormatInt(id, 10))
	}

	return c.games(ctx, fmt.Sprintf("%s where id = (%s); limit %d;", fields, strings.Join(list, ","), MostGamesAtOnce))
}

func (c *Client) games(ctx context.Context, query string) ([]Game, error) {
	if err := c.waitForTurn(ctx); err != nil {
		return nil, err
	}

	defer c.open.Release(1)

	request, err := http.NewRequestWithContext(ctx, http.MethodPost, c.apiURL+"/games", strings.NewReader(query))
	if err != nil {
		return nil, err
	}

	request.Header.Set("Client-ID", c.clientID)
	response, err := c.http.Do(request)
	if err != nil {
		return nil, fmt.Errorf("ask IGDB: %w", err)
	}

	defer response.Body.Close()

	if response.StatusCode == http.StatusTooManyRequests {
		return nil, ErrBusy
	}

	if response.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("IGDB replied %s", response.Status)
	}

	var replies []gameReply
	if err := json.NewDecoder(response.Body).Decode(&replies); err != nil {
		return nil, fmt.Errorf("read IGDB reply: %w", err)
	}

	games := make([]Game, 0, len(replies))
	for _, reply := range replies {
		games = append(games, reply.game())
	}

	return games, nil
}

func (c *Client) waitForTurn(ctx context.Context) error {
	ctx, cancel := context.WithTimeout(ctx, longestWait)
	defer cancel()

	if err := c.open.Acquire(ctx, 1); err != nil {
		return fmt.Errorf("%w: %w", ErrBusy, err)
	}

	if err := c.pace.Wait(ctx); err != nil {
		c.open.Release(1)
		return fmt.Errorf("%w: %w", ErrBusy, err)
	}

	return nil
}

func quote(text string) string {
	return `"` + strings.NewReplacer(`\`, `\\`, `"`, `\"`).Replace(text) + `"`
}
