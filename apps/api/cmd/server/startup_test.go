package main

import (
	"context"
	"net"
	"os"
	"os/exec"
	"strings"
	"testing"
	"time"
)

// Execute the real main entry point in a child process because it calls os.Exit.
func TestStartupGuardChild(t *testing.T) {
	if os.Getenv("RPD_STARTUP_TEST_CHILD") != "1" {
		return
	}
	main()
	os.Exit(0)
}

func TestUnsafeStartupExitsBeforeInfrastructure(t *testing.T) {
	tests := []struct {
		name, env, mode, pepper, localCompose, want string
	}{
		{"missing environment", "", "disabled", "", "false", "APP_ENV"},
		{"unknown environment", "unknown", "api-key", "", "false", "APP_ENV"},
		{"production disabled", "production", "disabled", "", "false", "disabled authentication"},
		{"staging missing auth", "staging", "", "", "false", "AUTH_MODE"},
		{"production weak pepper", "production", "api-key", "synthetic-short", "false", "API_KEY_PEPPER"},
		{"production local compose", "production", "disabled", "", "true", "RPD_LOCAL_COMPOSE"},
	}
	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			trap, err := net.ListenTCP("tcp4", &net.TCPAddr{IP: net.ParseIP("127.0.0.1")})
			if err != nil {
				t.Fatal(err)
			}
			defer trap.Close()

			ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
			defer cancel()
			cmd := exec.CommandContext(ctx, os.Args[0], "-test.run=^TestStartupGuardChild$")
			cmd.Env = append(os.Environ(),
				"RPD_STARTUP_TEST_CHILD=1",
				"APP_ENV="+tc.env,
				"AUTH_MODE="+tc.mode,
				"API_KEY_PEPPER="+tc.pepper,
				"RPD_LOCAL_COMPOSE="+tc.localCompose,
				"HTTP_ADDR=127.0.0.1:0",
				"DATABASE_URL=postgres://test:test@"+trap.Addr().String()+"/test?sslmode=disable",
				"NATS_URL=nats://"+trap.Addr().String(),
				"STORAGE_ROOT="+t.TempDir(),
			)
			output, err := cmd.CombinedOutput()
			if ctx.Err() != nil {
				t.Fatal("unsafe startup did not exit promptly")
			}
			exit, ok := err.(*exec.ExitError)
			if !ok || exit.ExitCode() != 1 {
				t.Fatalf("expected startup exit 1; got %v", err)
			}
			log := string(output)
			if !strings.Contains(log, "invalid API startup configuration") || !strings.Contains(log, tc.want) {
				t.Fatal("expected configuration rejection before infrastructure startup")
			}
			if strings.Contains(log, "api_started") || (tc.pepper != "" && strings.Contains(log, tc.pepper)) {
				t.Fatal("unexpected listener startup or secret in logs")
			}

			// Any TCP connect made before rejection would be queued on this
			// local listener. No real database or queue is contacted.
			if err := trap.SetDeadline(time.Now().Add(100 * time.Millisecond)); err != nil {
				t.Fatal(err)
			}
			conn, err := trap.AcceptTCP()
			if err == nil {
				conn.Close()
				t.Fatal("unsafe startup attempted an infrastructure connection")
			}
			if nerr, ok := err.(net.Error); !ok || !nerr.Timeout() {
				t.Fatalf("unexpected TCP probe error: %v", err)
			}
		})
	}
}
