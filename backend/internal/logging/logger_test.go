package logging_test

import (
	"bytes"
	"encoding/json"
	"os"
	"path/filepath"
	"testing"

	"game-tracker/backend/internal/logging"
)

func TestNewWritesJSONToConsoleAndFile(t *testing.T) {
	var console bytes.Buffer
	path := filepath.Join(t.TempDir(), "api.log")
	logger, err := logging.New(&console, path)
	if err != nil {
		t.Fatal(err)
	}

	logger.Info("hello")

	file, err := os.ReadFile(path)
	if err != nil {
		t.Fatal(err)
	}
	if !bytes.Equal(file, console.Bytes()) {
		t.Errorf("file has %s, console has %s", file, console.Bytes())
	}
	var entry map[string]any
	if err := json.Unmarshal(file, &entry); err != nil || entry["msg"] != "hello" {
		t.Errorf("got entry %v, error %v", entry, err)
	}
}

func TestNewKeepsEarlierLogs(t *testing.T) {
	path := filepath.Join(t.TempDir(), "api.log")
	for range 2 {
		logger, err := logging.New(&bytes.Buffer{}, path)
		if err != nil {
			t.Fatal(err)
		}
		logger.Info("started")
	}

	file, err := os.ReadFile(path)
	if err != nil {
		t.Fatal(err)
	}
	if lines := bytes.Count(file, []byte("\n")); lines != 2 {
		t.Errorf("got %d lines, want 2", lines)
	}
}

func TestNewWithoutFileOnlyUsesConsole(t *testing.T) {
	var console bytes.Buffer
	logger, err := logging.New(&console, "")
	if err != nil {
		t.Fatal(err)
	}

	logger.Info("hello")

	if console.Len() == 0 {
		t.Error("nothing written to the console")
	}
}

func TestNewReportsUnwritableFile(t *testing.T) {
	notAFolder := filepath.Join(t.TempDir(), "file")
	if err := os.WriteFile(notAFolder, nil, 0o600); err != nil {
		t.Fatal(err)
	}

	if _, err := logging.New(&bytes.Buffer{}, filepath.Join(notAFolder, "api.log")); err == nil {
		t.Error("expected an error")
	}
}
