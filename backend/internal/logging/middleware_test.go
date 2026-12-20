package logging_test

import (
	"bytes"
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/gin-gonic/gin"

	"game-tracker/backend/internal/logging"
)

func TestMain(m *testing.M) {
	gin.SetMode(gin.TestMode)
	m.Run()
}

func handle(t *testing.T, handler gin.HandlerFunc) (*httptest.ResponseRecorder, map[string]any) {
	t.Helper()
	var logs bytes.Buffer
	logger, err := logging.New(&logs, "")
	if err != nil {
		t.Fatal(err)
	}
	router := gin.New()
	router.Use(logging.Requests(logger), logging.Panics())
	router.GET("/", handler)
	w := httptest.NewRecorder()

	router.ServeHTTP(w, httptest.NewRequest(http.MethodGet, "/", nil))

	var entry map[string]any
	if err := json.Unmarshal(logs.Bytes(), &entry); err != nil {
		t.Fatalf("want one JSON log line, got %q: %v", logs.String(), err)
	}
	return w, entry
}

func TestRequestsLogsTheIDSentToTheCaller(t *testing.T) {
	w, entry := handle(t, func(c *gin.Context) {
		logging.SetUser(c, "user-1")
		c.Status(http.StatusNoContent)
	})

	id := w.Header().Get("X-Request-Id")
	if id == "" || entry["id"] != id {
		t.Errorf("caller got ID %q, log has %v", id, entry["id"])
	}
	if entry["level"] != "INFO" || entry["msg"] != "request handled" || entry["user"] != "user-1" {
		t.Errorf("unexpected entry: %v", entry)
	}
}

func TestRequestsLogsErrorsTheCallerDoesNotSee(t *testing.T) {
	w, entry := handle(t, func(c *gin.Context) {
		_ = c.Error(errors.New("secret reason"))
		c.Status(http.StatusBadRequest)
	})

	if entry["level"] != "WARN" || entry["msg"] != "secret reason" {
		t.Errorf("unexpected entry: %v", entry)
	}
	if strings.Contains(w.Body.String(), "secret reason") {
		t.Error("the reason was sent to the caller")
	}
}

func TestPanicsAreLoggedAndHiddenFromTheCaller(t *testing.T) {
	w, entry := handle(t, func(*gin.Context) { panic("secret reason") })

	if w.Code != http.StatusInternalServerError || w.Body.String() != `{"error":"something went wrong"}` {
		t.Errorf("got %d %s", w.Code, w.Body)
	}
	if entry["level"] != "ERROR" || entry["msg"] != "panic: secret reason" {
		t.Errorf("unexpected entry: %v", entry)
	}
	if stack, _ := entry["stack"].(string); !strings.Contains(stack, "middleware_test.go") {
		t.Errorf("stack doesn't show where the panic happened: %s", stack)
	}
}
