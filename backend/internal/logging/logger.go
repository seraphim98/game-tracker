package logging

import (
	"fmt"
	"io"
	"log/slog"

	"gopkg.in/natefinch/lumberjack.v2"
)

const (
	maxFileMegabytes = 10
	maxOldFiles      = 10
)

func New(console io.Writer, filePath string) (*slog.Logger, error) {
	if filePath == "" {
		return slog.New(slog.NewJSONHandler(console, nil)), nil
	}

	file := &lumberjack.Logger{
		Filename:   filePath,
		MaxSize:    maxFileMegabytes,
		MaxBackups: maxOldFiles,
		Compress:   true,
	}
	if err := checkWritable(file); err != nil {
		return nil, fmt.Errorf("open log file: %w", err)
	}
	return slog.New(slog.NewJSONHandler(io.MultiWriter(console, file), nil)), nil
}

func checkWritable(w io.Writer) error {
	_, err := w.Write(nil)
	return err
}
