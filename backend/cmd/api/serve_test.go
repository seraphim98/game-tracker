package main

import (
	"context"
	"io"
	"net"
	"net/http"
	"testing"
)

func listen(t *testing.T) net.Listener {
	t.Helper()
	listener, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		t.Fatal(err)
	}
	return listener
}

func TestServeFinishesRunningRequestsBeforeStopping(t *testing.T) {
	requestStarted, finishRequest := make(chan struct{}), make(chan struct{})
	handler := http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		close(requestStarted)
		<-finishRequest
		_, _ = io.WriteString(w, "finished")
	})
	listener := listen(t)
	untilStopped, stop := context.WithCancel(t.Context())
	server := newServer(handler)
	stopping := make(chan struct{})
	server.RegisterOnShutdown(func() { close(stopping) })

	served := make(chan error, 1)
	go func() { served <- serve(untilStopped, listener, server) }()
	response := make(chan string, 1)
	go func() {
		res, err := http.Get("http://" + listener.Addr().String())
		if err != nil {
			response <- err.Error()
			return
		}
		defer res.Body.Close()
		body, _ := io.ReadAll(res.Body)
		response <- string(body)
	}()

	<-requestStarted
	stop()
	select {
	case <-stopping:
	case err := <-served:
		t.Fatalf("stopped before the request finished: %v", err)
	}
	close(finishRequest)

	if got := <-response; got != "finished" {
		t.Errorf("got response %q, want %q", got, "finished")
	}
	if err := <-served; err != nil {
		t.Errorf("serve returned %v", err)
	}
}

func TestServeReportsFailure(t *testing.T) {
	listener := listen(t)
	listener.Close()

	if err := serve(t.Context(), listener, newServer(http.NotFoundHandler())); err == nil {
		t.Error("expected an error from a closed listener")
	}
}

func TestNewServerLimitsSlowClients(t *testing.T) {
	server := newServer(http.NotFoundHandler())

	if server.ReadHeaderTimeout <= 0 || server.ReadTimeout <= 0 || server.WriteTimeout <= 0 || server.IdleTimeout <= 0 {
		t.Errorf("every timeout must be set: %+v", server)
	}
}

func TestRunRefusesToStartWithoutConfig(t *testing.T) {
	for _, name := range []string{"OIDC_ISSUER", "OIDC_KEYS_URL", "OIDC_AUDIENCE"} {
		t.Setenv(name, "")
	}

	if err := run(); err == nil {
		t.Error("expected an error")
	}
}
